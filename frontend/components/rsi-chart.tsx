"use client";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PricePoint } from "@/lib/types";

export function RsiChart({ data }: { data: PricePoint[] }) {
  return <div className="h-48"><ResponsiveContainer><LineChart data={data}><CartesianGrid stroke="#1d2532" vertical={false}/><XAxis dataKey="date" hide/><YAxis domain={[0,100]} ticks={[30,50,70]} axisLine={false} tickLine={false} tick={{ fill: "#6f7888", fontSize: 10 }}/><Tooltip contentStyle={{ background: "#0d1118", border: "1px solid #273142", borderRadius: 10 }}/><ReferenceLine y={70} stroke="#fb7185" strokeDasharray="4 4"/><ReferenceLine y={30} stroke="#c7f36b" strokeDasharray="4 4"/><Line dataKey="rsi" stroke="#54a7ff" dot={false} strokeWidth={2}/></LineChart></ResponsiveContainer></div>;
}
