"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "./logo";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const router = useRouter();
  const search = useSearchParams();
  const [form, setForm] = useState({ email: "", displayName: "", password: "" });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setPending(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.email, form.displayName, form.password);
      const destination = search.get("next");
      router.replace(destination?.startsWith("/") && !destination.startsWith("//") ? destination : "/");
    } catch (err) { setError(err instanceof Error ? err.message : "Authentication failed"); }
    finally { setPending(false); }
  }
  const registering = mode === "register";
  return <div className="grid min-h-screen lg:grid-cols-[1fr_520px]">
    <section className="hidden border-r border-line bg-[radial-gradient(circle_at_30%_30%,rgba(199,243,107,.12),transparent_35%)] p-14 lg:flex lg:flex-col lg:justify-between"><Logo/><div><p className="eyebrow text-lime">Learn without losing</p><h1 className="mt-4 max-w-2xl text-6xl font-black leading-[1.05]">Build investing confidence with virtual money.</h1><p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">Every StockLens account starts with $10,000 in paper cash. Research real US stocks, practice trading, and understand your results.</p></div><p className="text-xs text-muted">Educational simulation only. No real money or financial advice.</p></section>
    <section className="flex items-center justify-center p-6"><div className="w-full max-w-sm"><div className="mb-10 lg:hidden"><Logo/></div><p className="eyebrow">{registering ? "Create your private account" : "Welcome back"}</p><h2 className="mt-2 text-3xl font-black">{registering ? "Start paper trading" : "Sign in to StockLens"}</h2><p className="mt-2 text-sm text-muted">{registering ? "Your portfolio and trades are isolated from every other user." : "Continue with your personal simulator account."}</p>
      <form onSubmit={submit} className="mt-8 space-y-4">{registering&&<div><label className="mb-2 block text-xs font-bold text-muted">Display name</label><input required minLength={2} className="input" value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} placeholder="Alex Investor"/></div>}<div><label className="mb-2 block text-xs font-bold text-muted">Email</label><input required type="email" className="input" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></div><div><label className="mb-2 block text-xs font-bold text-muted">Password</label><input required type="password" minLength={registering?8:1} className="input" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder={registering?"At least 8 characters":"Your password"}/></div>{error&&<p className="rounded-xl bg-rose-400/10 p-3 text-sm font-semibold text-rose-400">{error}</p>}<button disabled={pending} className="w-full rounded-xl bg-lime py-3.5 text-sm font-black text-ink disabled:opacity-50">{pending?"PLEASE WAIT...":registering?"CREATE ACCOUNT":"SIGN IN"}</button></form>
      <p className="mt-6 text-center text-sm text-muted">{registering?"Already have an account?":"New to StockLens?"} <Link className="font-bold text-lime" href={registering?"/login":"/register"}>{registering?"Sign in":"Create account"}</Link></p>
    </div></section>
  </div>;
}
