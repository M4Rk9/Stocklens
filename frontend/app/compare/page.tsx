"use client";
import { useQueries } from "@tanstack/react-query";
import { useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/app-shell";
import { PageHeading, StatCard } from "@/components/ui";
import { getStock } from "@/lib/api";

const colors = ["#c7f36b", "#54a7ff", "#ad78ff", "#ff9f43"];
export default function ComparePage() {
  const [symbols, setSymbols] = useState(["AAPL", "MSFT", "NVDA"]);
  const queries = useQueries({ queries: symbols.map(symbol => ({ queryKey: ["compare", symbol], queryFn: () => getStock(symbol, "1Y") })) });
  const stocks = queries.flatMap(q => q.data ? [q.data] : []);
  const normalized = stocks[0]?.history.map((point, i) => ({ date: point.date, ...Object.fromEntries(stocks.map(stock => [stock.symbol, stock.history[i] ? (stock.history[i].close / stock.history[0].close - 1) * 100 : null])) })) ?? [];
  function toggle(symbol: string) { setSymbols(current => current.includes(symbol) ? current.filter(s => s !== symbol) : current.length < 4 ? [...current, symbol] : current); }
  return <AppShell><PageHeading eyebrow="Relative performance" title="Compare stocks" description="Benchmark returns, risk, and momentum across up to four securities."/>
    <div className="panel mb-5 p-5"><p className="eyebrow mb-3">Choose securities</p><div className="flex flex-wrap gap-2">{["AAPL","MSFT","TSLA","NVDA","AMZN","GOOGL"].map(s => <button key={s} onClick={() => toggle(s)} className={`chip ${symbols.includes(s) ? "border-lime bg-lime text-ink" : ""}`}>{s}</button>)}</div></div>
    <section className="panel mb-5 p-5 sm:p-6"><div className="mb-6"><p className="eyebrow">Normalized return</p><h3 className="mt-1 font-bold">Performance since period start</h3></div><div className="h-[420px]"><ResponsiveContainer><LineChart data={normalized}><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill:"#8992a3",fontSize:10}} minTickGap={50}/><YAxis axisLine={false} tickLine={false} tick={{fill:"#8992a3",fontSize:10}} tickFormatter={v=>`${v.toFixed(0)}%`}/><Tooltip contentStyle={{background:"#0d1118",border:"1px solid #273142",borderRadius:12}} formatter={(v)=>`${Number(v).toFixed(2)}%`}/>{symbols.map((s,i)=><Line key={s} dataKey={s} stroke={colors[i]} dot={false} strokeWidth={2.2} connectNulls/>)}</LineChart></ResponsiveContainer></div></section>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stocks.map(stock => <StatCard key={stock.symbol} label={stock.symbol} value={`${stock.changePercent >= 0 ? "+" : ""}${stock.changePercent.toFixed(2)}%`} detail={`${stock.volatility.toFixed(1)}% annual volatility`} trend={stock.changePercent}/>)}</div>
  </AppShell>;
}
