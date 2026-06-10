"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PriceChart } from "@/components/price-chart";
import { RsiChart } from "@/components/rsi-chart";
import { TradeTicket } from "@/components/trade-ticket";
import { Skeleton, StatCard } from "@/components/ui";
import { addWatchlist, getPortfolio, getStock } from "@/lib/api";
import { Range } from "@/lib/types";

const ranges: Range[] = ["1M","3M","6M","1Y","5Y"];
export default function StockPage(){
 const params=useParams<{symbol:string}>(); const symbol=decodeURIComponent(params.symbol).toUpperCase(); const [range,setRange]=useState<Range>("1Y");
 const stock=useQuery({queryKey:["stock",symbol,range],queryFn:()=>getStock(symbol,range)}); const portfolio=useQuery({queryKey:["portfolio"],queryFn:getPortfolio});
 const owned=portfolio.data?.holdings.find(h=>h.symbol===symbol)?.quantity??0;
 return <AppShell><Link href="/" className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-muted hover:text-white"><ArrowLeft size={15}/>BACK TO SIMULATOR</Link>{!stock.data?<Skeleton className="h-[600px]"/>:<><div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-3"><h1 className="text-4xl font-black">{stock.data.symbol}</h1><span className="rounded bg-white/5 px-2 py-1 text-[10px] font-bold text-muted">{stock.data.exchange}</span></div><p className="mt-2 text-muted">{stock.data.name}</p></div><div className="flex items-center gap-3"><div className="text-right"><p className="text-3xl font-black">${stock.data.currentPrice.toFixed(2)}</p><p className={`text-sm font-bold ${stock.data.change>=0?"text-lime":"text-rose-400"}`}>{stock.data.change>=0?"+":""}{stock.data.change.toFixed(2)} ({stock.data.changePercent.toFixed(2)}%)</p></div><button onClick={()=>addWatchlist(symbol)} className="grid h-11 w-11 place-items-center rounded-xl border border-line hover:text-lime" title="Add to watchlist"><Plus size={18}/></button></div></div>
 <div className="mb-5 grid gap-4 sm:grid-cols-3"><StatCard label="Day range" value={`$${stock.data.dayLow.toFixed(2)} – $${stock.data.dayHigh.toFixed(2)}`} detail="Today's low and high"/><StatCard label="52-week range" value={`$${stock.data.fiftyTwoWeekLow.toFixed(0)} – $${stock.data.fiftyTwoWeekHigh.toFixed(0)}`} detail="Long-term trading range"/><StatCard label="Volatility" value={`${stock.data.volatility.toFixed(2)}%`} detail="Annualized price variability"/></div>
 <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]"><div className="space-y-5"><section className="panel p-5"><div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row"><div><p className="eyebrow">Price history</p><h2 className="mt-1 font-black">Trend and moving averages</h2></div><div className="flex rounded-lg border border-line p-1">{ranges.map(r=><button key={r} onClick={()=>setRange(r)} className={`rounded px-3 py-1.5 text-xs font-bold ${range===r?"bg-lime text-ink":"text-muted"}`}>{r}</button>)}</div></div><PriceChart data={stock.data.history}/></section><section className="panel p-5"><div className="flex justify-between"><div><p className="eyebrow">Momentum</p><h2 className="mt-1 font-black">Relative Strength Index</h2></div><b className="text-xl text-blue-400">{stock.data.history.at(-1)?.rsi?.toFixed(1)??"—"}</b></div><RsiChart data={stock.data.history}/><p className="text-xs leading-relaxed text-muted">RSI compares recent gains and losses. Above 70 can indicate overbought conditions; below 30 can indicate oversold conditions. It is not a prediction.</p></section></div><TradeTicket symbol={symbol} price={stock.data.currentPrice} cash={portfolio.data?.cashBalance??0} owned={owned}/></div></>}
 </AppShell>}
