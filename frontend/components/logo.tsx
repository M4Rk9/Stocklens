import { Activity } from "lucide-react";

export function Logo() {
  return <div className="flex items-center gap-3">
    <div className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-ink"><Activity size={18} strokeWidth={2.7} /></div>
    <div><p className="text-base font-black tracking-tight">STOCKLENS</p><p className="eyebrow -mt-0.5">Market intelligence</p></div>
  </div>;
}
