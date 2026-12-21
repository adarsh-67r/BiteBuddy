"use client";
import { useState } from "react";
import { CircleAlert, CircleCheck, Clock } from "lucide-react";
import Shell from "@/components/Shell";
import { isToday, orders, saveOrders, useStore, type Order } from "@/lib/store";

export default function CounterApp() {
  const ready = useStore();
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<{ ok: boolean; msg: string; order?: Order } | null>(null);
  if (!ready) return null;

  const today = orders().filter((o) => isToday(o.at));
  const waiting = today.filter((o) => !o.collectedAt);
  const done = today.length - waiting.length;

  function check(e: React.FormEvent) {
    e.preventDefault();
    const o = today.find((x) => x.pin === pin); // PIN is single-use and valid only today
    if (!o) return setResult({ ok: false, msg: "No order with this PIN today. Ask the customer to check their app." });
    if (o.collectedAt) return setResult({ ok: false, msg: "This PIN was already used. The meal has been collected." });
    saveOrders(orders().map((x) => (x.id === o.id ? { ...x, collectedAt: Date.now() } : x)));
    setResult({ ok: true, msg: "Hand over the meal.", order: o });
    setPin("");
  }

  return (
    <Shell>
      <main className="max-w-3xl mx-auto px-5 py-10 space-y-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink">Pickup counter</h1>
          <p className="text-muted mt-2">Used at the campus gate and at restaurants for self-pickup. Pass orders look the same as paid ones.</p>
        </div>

        <form onSubmit={check} className="card p-6">
          <label htmlFor="pin" className="font-bold text-ink">Customer PIN</label>
          <div className="flex gap-3 mt-3">
            <input id="pin" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); setResult(null); }} inputMode="numeric" autoComplete="off" placeholder="• • • •"
              className="tnum flex-1 min-w-0 text-4xl font-extrabold tracking-[0.5em] text-center border-2 border-line rounded-xl px-4 py-4 focus:border-brand focus:outline-none placeholder:text-line" />
            <button disabled={pin.length !== 4} className="px-8 rounded-xl bg-brand hover:bg-brand-dark text-white font-extrabold text-lg disabled:bg-line disabled:text-muted">Verify</button>
          </div>
          {result && (
            <div role="status" className={`mt-4 rounded-xl p-4 flex gap-3 ${result.ok ? "bg-ok-soft text-ok-dark" : "bg-red-50 text-red-800"}`}>
              {result.ok ? <CircleCheck size={24} className="shrink-0" /> : <CircleAlert size={24} className="shrink-0" />}
              <div>
                <p className="font-extrabold">{result.ok ? "PIN verified" : "Can't verify this PIN"}</p>
                <p>{result.msg}</p>
                {result.order && <p className="font-semibold mt-1">{result.order.meal.name} · {result.order.meal.restaurant}</p>}
              </div>
            </div>
          )}
        </form>

        <div className="card">
          <div className="px-5 py-4 flex justify-between items-center border-b border-line">
            <p className="font-extrabold text-ink">Waiting for pickup</p>
            <p className="text-sm text-muted tnum">{waiting.length} waiting · {done} collected today</p>
          </div>
          {waiting.length === 0 ? <p className="text-muted px-5 py-6">No orders waiting right now.</p> : (
            <ul className="divide-y divide-line">
              {waiting.map((o) => (
                <li key={o.id} className="px-5 py-3.5 flex justify-between items-center">
                  <div><p className="font-bold text-ink-2">{o.meal.name}</p><p className="text-sm text-muted">{o.meal.restaurant} · {o.pickup === "self" ? "Self-pickup" : "Campus gate"}</p></div>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink-2 bg-surface px-3 py-1 rounded-full"><Clock size={14} /> {o.slot}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </Shell>
  );
}
