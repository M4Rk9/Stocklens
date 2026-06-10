"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CircleDollarSign, ShieldCheck, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { StockSearch } from "@/components/stock-search";
import { EmptyState, PageHeading, Skeleton, StatCard } from "@/components/ui";
import { getPortfolio, getTrades } from "@/lib/api";

const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
const lessons = [
  ["What is a stock?", "A stock represents a small ownership stake in a public company.", CircleDollarSign],
  ["Diversification", "Spreading money across companies can reduce the impact of one poor performer.", ShieldCheck],
  ["Unrealized P/L", "Your paper gain or loss while you still own an investment.", TrendingUp],
  ["Cost basis", "The average price you paid, used to measure investment performance.", BookOpen],
] as const;

export default function SimulatorPage() {
  const router = useRouter();
  const portfolio = useQuery({ queryKey: ["portfolio"], queryFn: getPortfolio });
  const trades = useQuery({ queryKey: ["trades"], queryFn: getTrades });
  const data = portfolio.data;

  return <AppShell>
    <PageHeading eyebrow="Beginner paper trading" title="Practice investing. Risk nothing." description="Start with $10,000 in virtual cash, research US stocks, and learn how portfolio decisions affect performance." action={<span className="rounded-full border border-lime/20 bg-lime/10 px-3 py-2 text-xs font-bold text-lime">SIMULATION MODE</span>}/>
    <div className="panel mb-5 p-5"><p className="eyebrow mb-3">Find your next paper trade</p><StockSearch value="" onSelect={symbol => router.push(`/stocks/${symbol}`)}/></div>
    {portfolio.isLoading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Skeleton/><Skeleton/><Skeleton/><Skeleton/></div> : portfolio.isError || !data ? <EmptyState title="Connect the trading API" copy="Start the FastAPI backend on port 8000, then refresh this page."/> : <>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total account value" value={money(data.totalAccountValue)} detail={`${data.totalReturnPercent >= 0 ? "+" : ""}${data.totalReturnPercent.toFixed(2)}% since you started`} trend={data.totalReturnPercent}/>
        <StatCard label="Cash available" value={money(data.cashBalance)} detail="Available buying power"/>
        <StatCard label="Invested value" value={money(data.portfolioValue)} detail={`${data.holdings.length} open positions`}/>
        <StatCard label="Realized P/L" value={money(data.realizedProfitLoss)} detail="Profit or loss from completed sales" trend={data.realizedProfitLoss / data.startingBalance * 100}/>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-line p-5"><div><p className="eyebrow">Open positions</p><h2 className="mt-1 text-xl font-black">Your holdings</h2></div><button onClick={() => router.push("/portfolio")} className="flex items-center gap-1 text-xs font-bold text-lime">VIEW PORTFOLIO <ArrowRight size={14}/></button></div>
          {!data.holdings.length ? <div className="p-6"><EmptyState title="Your $10,000 is ready" copy="Search for a US stock above and place your first simulated buy order."/></div> : <div className="overflow-x-auto"><table className="w-full min-w-[650px]"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-muted">{["Company","Shares","Avg. cost","Market value","Unrealized P/L"].map(x=><th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody>{data.holdings.map(h=><tr key={h.id} onClick={()=>router.push(`/stocks/${h.symbol}`)} className="cursor-pointer border-t border-line hover:bg-white/[.02]"><td className="px-5 py-4 font-black">{h.symbol}</td><td className="px-5">{h.quantity.toFixed(4)}</td><td className="px-5">{money(h.averagePrice)}</td><td className="px-5 font-bold">{money(h.currentValue)}</td><td className={`px-5 font-bold ${h.unrealizedProfitLoss>=0?"text-lime":"text-rose-400"}`}>{money(h.unrealizedProfitLoss)} <span className="text-xs">({h.unrealizedProfitLossPercent.toFixed(2)}%)</span></td></tr>)}</tbody></table></div>}
        </section>
        <section className="panel p-5"><p className="eyebrow">Recent activity</p><h2 className="mt-1 text-xl font-black">Trade history</h2><div className="mt-4 space-y-3">{!trades.data?.length ? <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No orders yet. Your first trade will appear here.</p> : trades.data.slice(0,5).map(t=><div key={t.id} className="flex items-center justify-between rounded-xl border border-line p-3"><div><span className={`mr-2 rounded px-2 py-1 text-[10px] font-black ${t.side==="BUY"?"bg-lime/10 text-lime":"bg-rose-400/10 text-rose-400"}`}>{t.side}</span><b className="text-sm">{t.symbol}</b><p className="mt-1 text-xs text-muted">{t.quantity.toFixed(4)} shares</p></div><div className="text-right"><b className="text-sm">{money(t.totalAmount)}</b><p className="mt-1 text-[10px] text-muted">@ {money(t.executionPrice)}</p></div></div>)}</div></section>
      </div>
    </>}
    <section id="learn" className="mt-8 scroll-mt-24"><p className="eyebrow">Learn as you practice</p><h2 className="mt-1 text-2xl font-black">Investing basics</h2><div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{lessons.map(([title,copy,Icon])=><article key={title} className="panel p-5"><div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-lime/10 text-lime"><Icon size={19}/></div><h3 className="font-black">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{copy}</p></article>)}</div></section>
    <footer className="mt-8 border-t border-line py-5 text-center text-xs text-muted">StockLens is an educational paper trading simulator. It does not use real money and does not provide financial advice.</footer>
  </AppShell>;
}
