"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { FormEvent, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeading } from "@/components/ui";
import { addWatchlist, getStock, getWatchlist, removeWatchlist } from "@/lib/api";

export default function WatchlistPage() {
  const [symbol, setSymbol] = useState(""); const client = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["watchlist"], queryFn: getWatchlist });
  const snapshots = useQuery({ queryKey: ["watchlist-stocks", data.map(x=>x.symbol).join(",")], queryFn: async () => Promise.all(data.map(x=>getStock(x.symbol,"1M"))), enabled: data.length > 0 });
  const add = useMutation({ mutationFn: addWatchlist, onSuccess: () => { setSymbol(""); client.invalidateQueries({queryKey:["watchlist"]}); }});
  const remove = useMutation({ mutationFn: removeWatchlist, onSuccess: () => client.invalidateQueries({queryKey:["watchlist"]}) });
  function submit(e: FormEvent) { e.preventDefault(); if(symbol) add.mutate(symbol); }
  return <AppShell><PageHeading eyebrow="Personal market radar" title="Watchlist" description="Track the companies and price movements that matter to your next decision." action={<form onSubmit={submit} className="flex gap-2"><input className="input w-44" value={symbol} onChange={e=>setSymbol(e.target.value)} placeholder="Add ticker"/><button className="rounded-xl bg-lime px-4 text-ink"><Plus size={18}/></button></form>}/>
    {!data.length ? <EmptyState title="Your watchlist is clear" copy="Add AAPL, TSLA, MSFT, NVDA, or another US ticker to begin monitoring."/> : <div className="panel overflow-x-auto"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-line text-[10px] uppercase tracking-widest text-muted">{["Symbol","Price","Day change","Day range","Volatility",""].map(x=><th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody>{data.map((item,i)=>{const stock=snapshots.data?.[i];return <tr key={item.id} className="border-b border-line last:border-0"><td className="px-5 py-5"><b>{item.symbol}</b><p className="mt-1 text-xs text-muted">{stock?.name ?? "Loading market data"}</p></td><td className="px-5 font-mono font-bold">{stock?.currentPrice.toFixed(2) ?? "—"}</td><td className={`px-5 font-bold ${(stock?.changePercent??0)>=0?"text-lime":"text-rose-400"}`}>{stock ? `${stock.changePercent>=0?"+":""}${stock.changePercent.toFixed(2)}%` : "—"}</td><td className="px-5 text-sm text-muted">{stock ? `${stock.dayLow.toFixed(2)} – ${stock.dayHigh.toFixed(2)}` : "—"}</td><td className="px-5">{stock ? `${stock.volatility.toFixed(1)}%` : "—"}</td><td className="px-5"><button onClick={()=>remove.mutate(item.id)} className="text-muted hover:text-rose-400"><Trash2 size={17}/></button></td></tr>})}</tbody></table></div>}
  </AppShell>;
}
