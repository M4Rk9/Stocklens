from functools import lru_cache
import numpy as np
import pandas as pd
import yfinance as yf

PERIODS = {"1M": "1mo", "3M": "3mo", "6M": "6mo", "1Y": "1y", "5Y": "5y"}
SUPPORTED = {
    "AAPL": "Apple Inc.", "TSLA": "Tesla, Inc.", "MSFT": "Microsoft Corporation",
    "AMZN": "Amazon.com, Inc.", "GOOGL": "Alphabet Inc.", "NVDA": "NVIDIA Corporation",
    "META": "Meta Platforms, Inc.", "NFLX": "Netflix, Inc.", "AMD": "Advanced Micro Devices",
}


def _number(value, default=0.0):
    try:
        if value is None or pd.isna(value):
            return default
        return round(float(value), 4)
    except (TypeError, ValueError):
        return default


def _indicators(frame: pd.DataFrame) -> pd.DataFrame:
    data = frame.copy()
    close = data["Close"]
    data["MA20"] = close.rolling(20).mean()
    data["MA50"] = close.rolling(50).mean()
    data["MA200"] = close.rolling(200).mean()
    data["DailyReturn"] = close.pct_change()
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(14).mean()
    loss = -delta.clip(upper=0).rolling(14).mean()
    data["RSI"] = 100 - (100 / (1 + gain / loss.replace(0, np.nan)))
    return data


@lru_cache(maxsize=128)
def get_stock(symbol: str, range_key: str = "1Y") -> dict:
    symbol = symbol.strip().upper()
    ticker = yf.Ticker(symbol)
    history = ticker.history(period=PERIODS.get(range_key, "1y"), interval="1d", auto_adjust=True)
    if history.empty:
        raise ValueError(f"No market data found for {symbol}")
    history = _indicators(history)
    info = ticker.fast_info
    current = _number(history["Close"].iloc[-1])
    previous = _number(history["Close"].iloc[-2], current) if len(history) > 1 else current
    volatility = _number(history["DailyReturn"].std() * np.sqrt(252) * 100)
    points = []
    for index, row in history.iterrows():
        points.append({
            "date": index.strftime("%Y-%m-%d"), "open": _number(row["Open"]),
            "high": _number(row["High"]), "low": _number(row["Low"]),
            "close": _number(row["Close"]), "volume": int(_number(row["Volume"])),
            "ma20": None if pd.isna(row["MA20"]) else _number(row["MA20"]),
            "ma50": None if pd.isna(row["MA50"]) else _number(row["MA50"]),
            "ma200": None if pd.isna(row["MA200"]) else _number(row["MA200"]),
            "rsi": None if pd.isna(row["RSI"]) else _number(row["RSI"]),
            "dailyReturn": None if pd.isna(row["DailyReturn"]) else _number(row["DailyReturn"]),
        })
    change = current - previous
    return {
        "symbol": symbol, "name": SUPPORTED.get(symbol, symbol),
        "currency": getattr(info, "currency", "INR" if symbol.endswith(".NS") else "USD"),
        "exchange": getattr(info, "exchange", "NSE" if symbol.endswith(".NS") else "NASDAQ"),
        "currentPrice": current, "previousClose": previous, "change": _number(change),
        "changePercent": _number(change / previous * 100 if previous else 0),
        "dayHigh": _number(history["High"].iloc[-1]), "dayLow": _number(history["Low"].iloc[-1]),
        "fiftyTwoWeekHigh": _number(history["High"].max()), "fiftyTwoWeekLow": _number(history["Low"].min()),
        "marketCap": _number(getattr(info, "market_cap", None), None),
        "volatility": volatility, "history": points,
    }


def search(query: str) -> list[dict]:
    query = query.upper().strip()
    return [{"symbol": symbol, "name": name} for symbol, name in SUPPORTED.items()
            if query in symbol or query in name.upper()][:8]
