import { PricePoint, StockSnapshot } from "./types";

const profiles: Record<string, [string, number, string]> = {
  AAPL: ["Apple Inc.", 201.12, "USD"],
  TSLA: ["Tesla, Inc.", 327.86, "USD"],
  MSFT: ["Microsoft Corporation", 472.62, "USD"],
  NVDA: ["NVIDIA Corporation", 177.42, "USD"],
  AMZN: ["Amazon.com, Inc.", 212.88, "USD"],
  GOOGL: ["Alphabet Inc.", 176.31, "USD"],
};

function seededHistory(symbol: string, days = 260): PricePoint[] {
  const base = profiles[symbol]?.[1] ?? 100;
  let price = base * 0.76;
  return Array.from({ length: days }, (_, i) => {
    const wave = Math.sin(i / 11) * base * 0.008;
    const drift = base * 0.0009;
    const noise = Math.sin(i * 2.13 + symbol.length) * base * 0.004;
    price = Math.max(1, price + drift + wave * 0.12 + noise);
    const date = new Date();
    date.setDate(date.getDate() - (days - i));
    const close = Number(price.toFixed(2));
    return {
      date: date.toISOString().slice(0, 10), open: close * 0.997,
      high: close * 1.012, low: close * 0.988, close, volume: 35_000_000 + i * 2400,
      ma20: i > 19 ? close * 0.986 : null, ma50: i > 49 ? close * 0.958 : null,
      ma200: i > 199 ? close * 0.84 : null, rsi: 48 + Math.sin(i / 8) * 18,
      dailyReturn: i ? Math.sin(i * 1.7) * 0.012 : null,
    };
  });
}

export function demoSnapshot(symbol = "AAPL"): StockSnapshot {
  const key = symbol.toUpperCase();
  const [name, currentPrice, currency] = profiles[key] ?? [`${key} Corporation`, 100, "USD"];
  const previousClose = currentPrice * 0.9874;
  return {
    symbol: key, name, currency, exchange: "NASDAQ",
    currentPrice, previousClose, change: currentPrice - previousClose,
    changePercent: ((currentPrice - previousClose) / previousClose) * 100,
    dayHigh: currentPrice * 1.012, dayLow: currentPrice * 0.981,
    fiftyTwoWeekHigh: currentPrice * 1.14, fiftyTwoWeekLow: currentPrice * 0.64,
    marketCap: currentPrice * 15_200_000_000, volatility: 24.72,
    history: seededHistory(key),
  };
}
