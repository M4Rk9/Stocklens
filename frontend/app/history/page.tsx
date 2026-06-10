"use client";

import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeading, Skeleton } from "@/components/ui";
import { getTrades } from "@/lib/api";

const money=(v:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(v);
export default function HistoryPage(){
  const {data,isLoading,isError}=useQuery({queryKey:["trades"],queryFn:getTrades});
  return <AppShell><PageHeading eyebrow="Execution ledger" title="Trade history" description="Review every simulated buy and sell, including execution price and realized results."/>
    {isLoading?<Skeleton className="h-96"/>:isError?<EmptyState title="History unavailable" copy="Start the backend API and refresh the page."/>:!data?.length?<EmptyState title="No trades yet" copy="Your completed paper orders will be recorded here."/>:<div className="panel overflow-x-auto"><table className="w-full min-w-[820px]"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-muted">{["Side","Ticker","Quantity","Execution price","Order value","Realized P/L","Date and time"].map(x=><th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody>{data.map(t=><tr key={t.id} className="border-t border-line"><td className="px-5 py-5"><span className={`rounded px-2.5 py-1.5 text-[10px] font-black ${t.side==="BUY"?"bg-lime/10 text-lime":"bg-rose-400/10 text-rose-400"}`}>{t.side}</span></td><td className="px-5 font-black">{t.symbol}</td><td className="px-5">{t.quantity.toFixed(4)}</td><td className="px-5 font-mono">{money(t.executionPrice)}</td><td className="px-5 font-bold">{money(t.totalAmount)}</td><td className={`px-5 font-bold ${t.realizedProfitLoss>0?"text-lime":t.realizedProfitLoss<0?"text-rose-400":"text-muted"}`}>{t.side==="SELL"?money(t.realizedProfitLoss):"—"}</td><td className="px-5 text-sm text-muted">{new Date(t.executedAt).toLocaleString()}</td></tr>)}</tbody></table></div>}
  </AppShell>;
}
