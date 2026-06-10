export type Range = "1M" | "3M" | "6M" | "1Y" | "5Y";

export interface PricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ma20?: number | null;
  ma50?: number | null;
  ma200?: number | null;
  rsi?: number | null;
  dailyReturn?: number | null;
}

export interface StockSnapshot {
  symbol: string;
  name: string;
  currency: string;
  exchange: string;
  currentPrice: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  marketCap?: number | null;
  volatility: number;
  history: PricePoint[];
}

export interface WatchlistItem {
  id: number;
  symbol: string;
  addedAt: string;
  snapshot?: StockSnapshot;
}

export interface Holding {
  id: number;
  symbol: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  currentValue: number;
  investedValue: number;
  unrealizedProfitLoss: number;
  unrealizedProfitLossPercent: number;
  allocation: number;
}

export interface Portfolio {
  startingBalance: number;
  cashBalance: number;
  holdings: Holding[];
  investedValue: number;
  portfolioValue: number;
  totalAccountValue: number;
  unrealizedProfitLoss: number;
  realizedProfitLoss: number;
  totalReturn: number;
  totalReturnPercent: number;
}

export interface Trade {
  id: number;
  side: "BUY" | "SELL";
  symbol: string;
  quantity: number;
  executionPrice: number;
  totalAmount: number;
  realizedProfitLoss: number;
  executedAt: string;
}

export interface User {
  id: number;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "bearer";
  user: User;
}
