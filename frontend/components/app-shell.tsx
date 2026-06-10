"use client";

import { Bell, BookOpen, BriefcaseBusiness, History, LayoutDashboard, LogOut, Menu, Search, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "./logo";

const links = [
  ["Simulator", "/", LayoutDashboard], ["Portfolio", "/portfolio", BriefcaseBusiness],
  ["Trade history", "/history", History], ["Watchlist", "/watchlist", Star],
  ["Learn", "/#learn", BookOpen],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!loading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`); }, [loading, user, router, pathname]);
  if (loading || !user) return <div className="grid min-h-screen place-items-center bg-ink"><div className="h-9 w-9 animate-spin rounded-full border-2 border-line border-t-lime" /></div>;
  return <div className="min-h-screen">
    <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-ink/95 p-5 backdrop-blur-xl transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-10 flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} className="lg:hidden"><X size={20} /></button></div>
      <nav className="space-y-1">
        {links.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${(href === "/" ? pathname === href : pathname.startsWith(href.split("#")[0]) && href !== "/#learn") ? "bg-lime text-ink" : "text-muted hover:bg-white/5 hover:text-white"}`}><Icon size={17} />{label}</Link>)}
      </nav>
      <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-line bg-gradient-to-br from-white/[.06] to-transparent p-4">
        <p className="eyebrow">Data engine</p><div className="mt-2 flex items-center gap-2 text-xs font-semibold"><span className="h-2 w-2 rounded-full bg-lime shadow-[0_0_10px_#c7f36b]" /> Market feed active</div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted">Paper trading only. No real money involved.</p>
      </div>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-line bg-ink/80 px-4 backdrop-blur-xl sm:px-7">
        <div className="flex items-center gap-3"><button onClick={() => setOpen(true)} className="lg:hidden"><Menu /></button><div className="hidden items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2.5 text-muted sm:flex"><Search size={15} /><span className="text-xs">Search with the dashboard below</span><kbd className="ml-10 rounded border border-line px-1.5 py-0.5 text-[10px]">Ctrl K</kbd></div></div>
        <div className="flex items-center gap-3"><div className="hidden text-right md:block"><p className="text-xs font-bold">{user.displayName}</p><p className="text-[10px] text-muted">{user.email}</p></div><button className="grid h-10 w-10 place-items-center rounded-xl border border-line text-muted"><Bell size={17} /></button><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-lime to-emerald-400 text-xs font-black text-ink">{user.displayName.slice(0,2).toUpperCase()}</div><button onClick={() => { logout(); router.replace("/login"); }} title="Sign out" className="grid h-10 w-10 place-items-center rounded-xl border border-line text-muted hover:text-rose-400"><LogOut size={16}/></button></div>
      </header>
      <main className="mx-auto max-w-[1600px] p-4 sm:p-7">{children}</main>
    </div>
  </div>;
}
