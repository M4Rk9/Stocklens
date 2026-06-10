"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FormEvent, useMemo, useState } from "react";
import { placeOrder } from "@/lib/api";

export function TradeTicket({ symbol, price, cash, owned }: { symbol: string; price: number; cash: number; owned: number }) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const queryClient = useQueryClient();
  const estimate = useMemo(() => Number(quantity || 0) * price, [quantity, price]);
  const mutation = useMutation({
    mutationFn: () => placeOrder(side, { symbol, quantity: Number(quantity) }),
    onSuccess: () => { setQuantity(""); queryClient.invalidateQueries({ queryKey: ["portfolio"] }); queryClient.invalidateQueries({ queryKey: ["trades"] }); },
  });
  function submit(event: FormEvent) { event.preventDefault(); mutation.reset(); mutation.mutate(); }
  const clientError = Number(quantity) <= 0 ? "Enter a quantity greater than zero" : side === "buy" && estimate > cash ? "Order exceeds available cash" : side === "sell" && Number(quantity) > owned ? "You cannot sell more shares than you own" : "";
  return <section className="panel p-5">
    <p className="eyebrow">Paper order</p><h3 className="mt-1 text-xl font-black">Trade {symbol}</h3>
    <div className="mt-5 grid grid-cols-2 rounded-xl bg-ink p-1"><button onClick={() => { setSide("buy"); mutation.reset(); }} className={`rounded-lg py-2.5 text-sm font-black ${side === "buy" ? "bg-lime text-ink" : "text-muted"}`}>BUY</button><button onClick={() => { setSide("sell"); mutation.reset(); }} className={`rounded-lg py-2.5 text-sm font-black ${side === "sell" ? "bg-rose-400 text-ink" : "text-muted"}`}>SELL</button></div>
    <form onSubmit={submit} className="mt-5 space-y-4"><div><label className="mb-2 block text-xs font-bold text-muted">Shares</label><input className="input" type="number" min="0" step="0.0001" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="0"/></div>
      <div className="space-y-3 rounded-xl border border-line bg-ink/60 p-4 text-sm"><div className="flex justify-between"><span className="text-muted">Market price</span><b>${price.toFixed(2)}</b></div><div className="flex justify-between"><span className="text-muted">Estimated total</span><b>${estimate.toFixed(2)}</b></div><div className="flex justify-between"><span className="text-muted">{side === "buy" ? "Buying power" : "Shares owned"}</span><b>{side === "buy" ? `$${cash.toFixed(2)}` : owned.toFixed(4)}</b></div></div>
      {(clientError && quantity) || mutation.error ? <p className="rounded-lg bg-rose-400/10 px-3 py-2 text-xs font-semibold text-rose-400">{mutation.error?.message || clientError}</p> : null}
      {mutation.isSuccess && <p className="rounded-lg bg-lime/10 px-3 py-2 text-xs font-semibold text-lime">Order executed successfully at ${mutation.data.executionPrice.toFixed(2)}</p>}
      <button disabled={!!clientError || mutation.isPending} className={`w-full rounded-xl py-3.5 text-sm font-black disabled:cursor-not-allowed disabled:opacity-40 ${side === "buy" ? "bg-lime text-ink" : "bg-rose-400 text-ink"}`}>{mutation.isPending ? "EXECUTING..." : `${side.toUpperCase()} ${symbol}`}</button>
    </form><p className="mt-4 text-center text-[10px] leading-relaxed text-muted">Orders use the latest available market quote. This is simulated trading, not financial advice.</p>
  </section>;
}
