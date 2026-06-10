"use client";

import { useQuery } from "@tanstack/react-query";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeading, Skeleton, StatCard } from "@/components/ui";
import { getPortfolio } from "@/lib/api";

const colors=["#c7f36b","#54a7ff","#ad78ff","#ff9f43","#fb7185","#2dd4bf"];
const money=(v:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(v);

export default function PortfolioPage(){
  const {data,isLoading,isError}=useQuery({queryKey:["portfolio"],queryFn:getPortfolio});
  return <AppShell><PageHeading eyebrow="Paper account" title="Portfolio" description="Understand where your virtual money is allocated and how each open position is performing."/>
    {isLoading?<Skeleton className="h-[500px]"/>:isError||!data?<EmptyState title="Portfolio unavailable" copy="Make sure the FastAPI server is running on port 8000."/>:<>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Account value" value={money(data.totalAccountValue)} detail={`${data.totalReturnPercent>=0?"+":""}${data.totalReturnPercent.toFixed(2)}% total return`} trend={data.totalReturnPercent}/><StatCard label="Cash balance" value={money(data.cashBalance)} detail="Available to invest"/><StatCard label="Portfolio value" value={money(data.portfolioValue)} detail={`${money(data.investedValue)} cost basis`}/><StatCard label="Unrealized P/L" value={money(data.unrealizedProfitLoss)} detail={`${money(data.realizedProfitLoss)} realized`} trend={data.unrealizedProfitLoss/data.startingBalance*100}/></div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section>{!data.holdings.length?<EmptyState title="No holdings yet" copy="Return to the simulator, research a stock, and place your first paper trade."/>:<div className="panel overflow-x-auto"><table className="w-full min-w-[760px]"><thead><tr className="text-left text-[10px] uppercase tracking-widest text-muted">{["Symbol","Shares","Average cost","Current price","Market value","Unrealized P/L","Allocation"].map(x=><th key={x} className="px-5 py-4">{x}</th>)}</tr></thead><tbody>{data.holdings.map(h=><tr key={h.id} className="border-t border-line"><td className="px-5 py-5 font-black">{h.symbol}</td><td className="px-5">{h.quantity.toFixed(4)}</td><td className="px-5">{money(h.averagePrice)}</td><td className="px-5">{money(h.currentPrice)}</td><td className="px-5 font-bold">{money(h.currentValue)}</td><td className={`px-5 font-bold ${h.unrealizedProfitLoss>=0?"text-lime":"text-rose-400"}`}>{money(h.unrealizedProfitLoss)} <span className="text-xs">({h.unrealizedProfitLossPercent.toFixed(2)}%)</span></td><td className="px-5">{h.allocation.toFixed(1)}%</td></tr>)}</tbody></table></div>}</section>
        <section className="panel p-5"><p className="eyebrow">Allocation</p><h2 className="mt-1 text-xl font-black">Where your money is</h2><div className="h-64"><ResponsiveContainer><PieChart><Pie data={[...data.holdings,{id:-1,symbol:"CASH",currentValue:data.cashBalance}]} dataKey="currentValue" nameKey="symbol" innerRadius={65} outerRadius={92} paddingAngle={3}>{[...data.holdings,{id:-1}].map((_,i)=><Cell key={i} fill={colors[i%colors.length]}/>)}</Pie><Tooltip contentStyle={{background:"#0d1118",border:"1px solid #273142",borderRadius:10}} formatter={v=>money(Number(v))}/></PieChart></ResponsiveContainer></div><div className="flex flex-wrap gap-3">{[...data.holdings.map(h=>h.symbol),"CASH"].map((s,i)=><span key={s} className="text-xs text-muted"><i className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{background:colors[i%colors.length]}}/>{s}</span>)}</div></section>
      </div>
    </>}
  </AppShell>;
}
