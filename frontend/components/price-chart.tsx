"use client";

import { Area, AreaChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PricePoint } from "@/lib/types";

const money = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);

export function PriceChart({ data, showIndicators = true }: { data: PricePoint[]; showIndicators?: boolean }) {
  return <div className="h-[360px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 15, right: 5, left: 0, bottom: 0 }}><defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#c7f36b" stopOpacity={0.2}/><stop offset="100%" stopColor="#c7f36b" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#1d2532" vertical={false} strokeDasharray="3 3"/><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#6f7888", fontSize: 10 }} minTickGap={45} tickFormatter={v => v.slice(5)}/><YAxis domain={["auto", "auto"]} orientation="right" axisLine={false} tickLine={false} tick={{ fill: "#6f7888", fontSize: 10 }} tickFormatter={money}/><Tooltip contentStyle={{ background: "#0d1118", border: "1px solid #273142", borderRadius: 12, fontSize: 12 }} labelStyle={{ color: "#8992a3" }} formatter={(value) => money(Number(value))}/><Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }}/><Area type="monotone" dataKey="close" name="Price" stroke="#c7f36b" strokeWidth={2.5} fill="url(#priceFill)" dot={false}/>{showIndicators && <><Line type="monotone" dataKey="ma20" name="MA 20" stroke="#54a7ff" dot={false} strokeWidth={1.2} connectNulls/><Line type="monotone" dataKey="ma50" name="MA 50" stroke="#ad78ff" dot={false} strokeWidth={1.2} connectNulls/><Line type="monotone" dataKey="ma200" name="MA 200" stroke="#ff9f43" dot={false} strokeWidth={1.2} connectNulls/></>}</AreaChart></ResponsiveContainer></div>;
}
