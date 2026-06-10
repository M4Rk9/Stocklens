from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import UserAccount, UserHolding, UserTrade
from .market import get_stock


class TradingError(ValueError):
    pass


def get_or_create_account(db: Session, user_id: int) -> UserAccount:
    account = db.scalar(select(UserAccount).where(UserAccount.user_id == user_id).with_for_update())
    if account is None:
        account = UserAccount(user_id=user_id, cash_balance=10_000.0, realized_profit_loss=0.0)
        db.add(account)
        db.flush()
    return account


def quote(symbol: str) -> float:
    try:
        price = float(get_stock(symbol, "1M")["currentPrice"])
    except Exception as exc:
        raise TradingError(f"Unable to find a valid US stock ticker: {symbol}") from exc
    if price <= 0:
        raise TradingError("Market price is unavailable")
    return price


def execute_order(db: Session, user_id: int, side: str, symbol: str, quantity: float) -> UserTrade:
    symbol = symbol.strip().upper()
    side = side.upper()
    if quantity <= 0:
        raise TradingError("Quantity must be greater than zero")
    account = get_or_create_account(db, user_id)
    holding = db.scalar(select(UserHolding).where(UserHolding.user_id == user_id,
                                                   UserHolding.symbol == symbol).with_for_update())
    realized = 0.0

    if side == "SELL" and (holding is None or quantity > holding.quantity + 1e-9):
        owned = holding.quantity if holding else 0
        raise TradingError(f"Insufficient shares. You own {owned:g} {symbol}")

    price = quote(symbol)
    total = round(price * quantity, 2)

    if side == "BUY":
        if total > account.cash_balance + 1e-6:
            raise TradingError(f"Insufficient cash. This order costs ${total:,.2f}")
        if holding is None:
            holding = UserHolding(user_id=user_id, symbol=symbol, quantity=quantity, average_price=price)
            db.add(holding)
        else:
            combined_cost = holding.quantity * holding.average_price + total
            holding.quantity += quantity
            holding.average_price = combined_cost / holding.quantity
        account.cash_balance -= total
    elif side == "SELL":
        assert holding is not None
        realized = round((price - holding.average_price) * quantity, 2)
        holding.quantity -= quantity
        account.cash_balance += total
        account.realized_profit_loss += realized
        if holding.quantity <= 1e-9:
            db.delete(holding)
    else:
        raise TradingError("Order side must be BUY or SELL")

    trade = UserTrade(user_id=user_id, side=side, symbol=symbol, quantity=quantity, execution_price=price,
                  total_amount=total, realized_profit_loss=realized)
    db.add(trade)
    db.commit()
    db.refresh(trade)
    return trade


def portfolio_snapshot(db: Session, user_id: int) -> dict:
    account = get_or_create_account(db, user_id)
    holdings = db.scalars(select(UserHolding).where(UserHolding.user_id == user_id).order_by(UserHolding.symbol)).all()
    rows, invested_value, market_value = [], 0.0, 0.0
    for holding in holdings:
        try:
            current = quote(holding.symbol)
        except TradingError:
            current = holding.average_price
        invested = holding.quantity * holding.average_price
        value = holding.quantity * current
        invested_value += invested
        market_value += value
        rows.append((holding, current, invested, value))

    result = []
    for holding, current, invested, value in rows:
        unrealized = value - invested
        result.append({
            "id": holding.id, "symbol": holding.symbol, "quantity": holding.quantity,
            "averagePrice": holding.average_price, "currentPrice": current,
            "investedValue": invested, "currentValue": value,
            "unrealizedProfitLoss": unrealized,
            "unrealizedProfitLossPercent": unrealized / invested * 100 if invested else 0,
            "allocation": value / market_value * 100 if market_value else 0,
        })
    unrealized_total = market_value - invested_value
    return {
        "startingBalance": 10_000.0, "cashBalance": account.cash_balance,
        "holdings": result, "investedValue": invested_value,
        "portfolioValue": market_value, "totalAccountValue": account.cash_balance + market_value,
        "unrealizedProfitLoss": unrealized_total,
        "realizedProfitLoss": account.realized_profit_loss,
        "totalReturn": account.cash_balance + market_value - 10_000.0,
        "totalReturnPercent": (account.cash_balance + market_value - 10_000.0) / 10_000.0 * 100,
    }
