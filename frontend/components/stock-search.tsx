"use client";

import { Search } from "lucide-react";
import { FormEvent, useState } from "react";

const quick = ["AAPL", "TSLA", "MSFT", "NVDA", "AMZN", "GOOGL"];

export function StockSearch({ value, onSelect }: { value: string; onSelect: (symbol: string) => void }) {
  const [query, setQuery] = useState(value);
  function submit(event: FormEvent) { event.preventDefault(); if (query.trim()) onSelect(query.trim().toUpperCase()); }
  return <div><form onSubmit={submit} className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} className="input h-14 pl-12 pr-24" placeholder="Search ticker, e.g. AAPL or RELIANCE.NS" /><button className="absolute right-2 top-2 rounded-lg bg-lime px-4 py-2.5 text-xs font-black text-ink">ANALYZE</button></form><div className="mt-3 flex flex-wrap gap-2">{quick.map(symbol => <button key={symbol} onClick={() => { setQuery(symbol); onSelect(symbol); }} className={`chip ${symbol === value ? "border-lime/40 text-lime" : ""}`}>{symbol}</button>)}</div></div>;
}
