import { demoSnapshot } from "./demo-data";
import { AuthResponse, Portfolio, Range, StockSnapshot, Trade, User, WatchlistItem } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";
const TOKEN_KEY = "stocklens_access_token";

export const getAccessToken = () => typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
export const setAccessToken = (token: string | null) => {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token); else localStorage.removeItem(TOKEN_KEY);
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options?.headers },
  });
  if (!response.ok) {
    const message = (await response.json().catch(() => ({}))).detail ?? "Request failed";
    if (response.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("stocklens:unauthorized"));
    throw new Error(message);
  }
  return response.json() as Promise<T>;
}

export async function getStock(symbol: string, range: Range): Promise<StockSnapshot> {
  try { return await request<StockSnapshot>(`/stocks/${encodeURIComponent(symbol)}?range=${range}`); }
  catch { return demoSnapshot(symbol); }
}

export const searchStocks = (query: string) => request<{ symbol: string; name: string }[]>(`/stocks/search?q=${encodeURIComponent(query)}`).catch(() => []);
export const getWatchlist = () => request<WatchlistItem[]>("/watchlist").catch(() => []);
export const addWatchlist = (symbol: string) => request<WatchlistItem>("/watchlist", { method: "POST", body: JSON.stringify({ symbol }) });
export const removeWatchlist = (id: number) => request<void>(`/watchlist/${id}`, { method: "DELETE" });
export const getPortfolio = () => request<Portfolio>("/portfolio");
export const getTrades = () => request<Trade[]>("/trades");
export const placeOrder = (side: "buy" | "sell", data: { symbol: string; quantity: number }) =>
  request<Trade>(`/orders/${side}`, { method: "POST", body: JSON.stringify(data) });
export const registerUser = (data: { email: string; displayName: string; password: string }) => request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(data) });
export const loginUser = (data: { email: string; password: string }) => request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(data) });
export const getMe = () => request<User>("/auth/me");
