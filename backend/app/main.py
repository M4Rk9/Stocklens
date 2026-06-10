from fastapi import Depends, FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .auth import create_access_token, get_current_user, hash_password, verify_password
from .config import settings
from .database import Base, engine, get_db
from .models import User, UserAccount, UserTrade, UserWatchlistItem
from .schemas import LoginCreate, OrderCreate, RegisterCreate, WatchlistCreate
from .services.market import get_stock, search
from .services.trading import TradingError, execute_order, portfolio_snapshot

Base.metadata.create_all(bind=engine)
app = FastAPI(title=settings.app_name, version="1.0.0", docs_url="/docs")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    return {"status": "healthy", "service": settings.app_name}


def _auth_response(user: User, token: str) -> dict:
    return {"accessToken": token, "tokenType": "bearer",
            "user": {"id": user.id, "email": user.email, "displayName": user.display_name,
                     "createdAt": user.created_at}}


@app.post("/api/v1/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterCreate, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user = User(email=email, display_name=payload.displayName.strip(),
                password_hash=hash_password(payload.password))
    db.add(user)
    try:
        db.flush()
        db.add(UserAccount(user_id=user.id, cash_balance=10_000.0, realized_profit_loss=0.0))
        db.commit()
        db.refresh(user)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="An account with this email already exists") from exc
    return _auth_response(user, create_access_token(user.id))


@app.post("/api/v1/auth/login")
def login(payload: LoginCreate, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower().strip()))
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return _auth_response(user, create_access_token(user.id))


@app.get("/api/v1/auth/me")
def me(user: User = Depends(get_current_user)):
    return {"id": user.id, "email": user.email, "displayName": user.display_name,
            "createdAt": user.created_at}


@app.get("/api/v1/stocks/search")
def stock_search(q: str = Query(min_length=1)):
    return search(q)


@app.get("/api/v1/stocks/{symbol}")
def stock_detail(symbol: str, range: str = Query("1Y", pattern="^(1M|3M|6M|1Y|5Y)$")):
    try:
        return get_stock(symbol, range)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Market data unavailable: {exc}") from exc


@app.get("/api/v1/stocks/{symbol}/summary")
def stock_summary(symbol: str):
    try:
        data = get_stock(symbol, "1Y")
        return {key: value for key, value in data.items() if key != "history"}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Market data unavailable: {exc}") from exc


@app.get("/api/v1/stocks/{symbol}/history")
def stock_history(symbol: str, range: str = Query("1Y", pattern="^(1M|3M|6M|1Y|5Y)$")):
    try:
        return get_stock(symbol, range)["history"]
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Market data unavailable: {exc}") from exc


@app.get("/api/v1/watchlist")
def list_watchlist(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    items = db.scalars(select(UserWatchlistItem).where(UserWatchlistItem.user_id == user.id)
                       .order_by(UserWatchlistItem.added_at.desc())).all()
    return [{"id": item.id, "symbol": item.symbol, "addedAt": item.added_at} for item in items]


@app.post("/api/v1/watchlist", status_code=status.HTTP_201_CREATED)
def create_watchlist(payload: WatchlistCreate, db: Session = Depends(get_db),
                     user: User = Depends(get_current_user)):
    item = UserWatchlistItem(user_id=user.id, symbol=payload.symbol.upper().strip())
    db.add(item)
    try:
        db.commit(); db.refresh(item)
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Symbol already exists in watchlist") from exc
    return {"id": item.id, "symbol": item.symbol, "addedAt": item.added_at}


@app.delete("/api/v1/watchlist/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_watchlist(item_id: int, db: Session = Depends(get_db),
                     user: User = Depends(get_current_user)):
    item = db.scalar(select(UserWatchlistItem).where(UserWatchlistItem.id == item_id,
                                                     UserWatchlistItem.user_id == user.id))
    if not item: raise HTTPException(status_code=404, detail="Watchlist item not found")
    db.delete(item); db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.get("/api/v1/portfolio")
def portfolio(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return portfolio_snapshot(db, user.id)


@app.get("/api/v1/holdings")
def holdings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return portfolio_snapshot(db, user.id)["holdings"]


def _order(side: str, payload: OrderCreate, db: Session, user: User):
    try:
        trade = execute_order(db, user.id, side, payload.symbol, payload.quantity)
    except TradingError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"id": trade.id, "side": trade.side, "symbol": trade.symbol,
            "quantity": trade.quantity, "executionPrice": trade.execution_price,
            "totalAmount": trade.total_amount, "realizedProfitLoss": trade.realized_profit_loss,
            "executedAt": trade.executed_at}


@app.post("/api/v1/orders/buy", status_code=status.HTTP_201_CREATED)
def buy(payload: OrderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _order("BUY", payload, db, user)


@app.post("/api/v1/orders/sell", status_code=status.HTTP_201_CREATED)
def sell(payload: OrderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return _order("SELL", payload, db, user)


@app.get("/api/v1/trades")
def trade_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    trades = db.scalars(select(UserTrade).where(UserTrade.user_id == user.id)
                        .order_by(UserTrade.executed_at.desc(), UserTrade.id.desc())).all()
    return [{"id": t.id, "side": t.side, "symbol": t.symbol, "quantity": t.quantity,
             "executionPrice": t.execution_price, "totalAmount": t.total_amount,
             "realizedProfitLoss": t.realized_profit_loss, "executedAt": t.executed_at}
            for t in trades]
