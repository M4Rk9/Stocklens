import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow mb-2">{eyebrow}</p><h1 className="text-3xl font-black tracking-tight sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm text-muted">{description}</p></div>{action}</div>;
}

export function StatCard({ label, value, detail, trend }: { label: string; value: string; detail: string; trend?: number }) {
  const positive = (trend ?? 0) >= 0;
  return <div className="panel p-5"><div className="flex items-start justify-between"><p className="eyebrow">{label}</p>{trend !== undefined && <span className={`flex items-center text-xs font-bold ${positive ? "text-lime" : "text-rose-400"}`}>{positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{Math.abs(trend).toFixed(2)}%</span>}</div><p className="metric mt-5">{value}</p><p className="mt-2 text-xs text-muted">{detail}</p></div>;
}

export function EmptyState({ title, copy }: { title: string; copy: string }) {
  return <div className="panel grid min-h-56 place-items-center p-8 text-center"><div><div className="mx-auto mb-4 h-12 w-12 rounded-full border border-dashed border-muted/50" /><h3 className="font-bold">{title}</h3><p className="mt-2 text-sm text-muted">{copy}</p></div></div>;
}

export function Skeleton({ className = "h-40" }: { className?: string }) { return <div className={`animate-pulse rounded-2xl border border-line bg-white/[.035] ${className}`} />; }
