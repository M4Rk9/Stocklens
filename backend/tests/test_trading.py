import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.database import Base
from backend.app.models import User
from backend.app.services import trading


@pytest.fixture()
def db():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


def test_buy_and_sell_updates_account_and_realized_pnl(db, monkeypatch):
    user = User(email="one@example.com", display_name="One", password_hash="test")
    db.add(user); db.commit(); db.refresh(user)
    price = {"value": 100.0}
    monkeypatch.setattr(trading, "quote", lambda _symbol: price["value"])
    trading.execute_order(db, user.id, "BUY", "AAPL", 10)
    price["value"] = 120.0
    result = trading.execute_order(db, user.id, "SELL", "AAPL", 4)
    portfolio = trading.portfolio_snapshot(db, user.id)
    assert result.realized_profit_loss == 80
    assert portfolio["cashBalance"] == 9480
    assert portfolio["holdings"][0]["quantity"] == 6
    assert portfolio["realizedProfitLoss"] == 80


def test_rejects_insufficient_cash_and_shares(db, monkeypatch):
    user = User(email="two@example.com", display_name="Two", password_hash="test")
    db.add(user); db.commit(); db.refresh(user)
    monkeypatch.setattr(trading, "quote", lambda _symbol: 500.0)
    with pytest.raises(trading.TradingError, match="Insufficient cash"):
        trading.execute_order(db, user.id, "BUY", "NVDA", 100)
    with pytest.raises(trading.TradingError, match="Insufficient shares"):
        trading.execute_order(db, user.id, "SELL", "NVDA", 1)


def test_portfolios_are_isolated_by_user(db, monkeypatch):
    first = User(email="first@example.com", display_name="First", password_hash="test")
    second = User(email="second@example.com", display_name="Second", password_hash="test")
    db.add_all([first, second]); db.commit(); db.refresh(first); db.refresh(second)
    monkeypatch.setattr(trading, "quote", lambda _symbol: 100.0)
    trading.execute_order(db, first.id, "BUY", "AAPL", 5)
    first_portfolio = trading.portfolio_snapshot(db, first.id)
    second_portfolio = trading.portfolio_snapshot(db, second.id)
    assert first_portfolio["cashBalance"] == 9500
    assert len(first_portfolio["holdings"]) == 1
    assert second_portfolio["cashBalance"] == 10_000
    assert second_portfolio["holdings"] == []
