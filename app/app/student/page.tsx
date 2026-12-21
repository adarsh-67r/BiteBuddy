"use client";
import { useEffect, useMemo, useState } from "react";
import {
  BadgePercent, Check, ChefHat, ChevronDown, ChevronLeft, ChevronRight, Clock, Droplets, Egg, KeyRound,
  MapPin, PackageCheck, Salad, Search, ShieldCheck, ShoppingBag, Star, Sunrise, Truck, UtensilsCrossed, X,
} from "lucide-react";
import Shell from "@/components/Shell";
import { CREDIT, SAMPLE_MEALS, type Meal } from "@/lib/pass";
import { ME, TIERS, orders, saveOrders, students, todaysOrder, useStore } from "@/lib/store";

type Data = { connected: boolean; canLogin?: boolean; campus?: string; credit?: number; meals?: Meal[]; error?: string; sample?: boolean };

const SLOTS = ["8:00–8:30 am", "8:30–9:00 am", "12:30–1:00 pm", "7:30–8:00 pm"];
const GOALS = [
  { tag: "Breakfast", Icon: Sunrise, tint: "bg-amber-50 text-amber-600" },
  { tag: "Iron+", Icon: Droplets, tint: "bg-rose-50 text-rose-600" },
  { tag: "Protein", Icon: Egg, tint: "bg-orange-50 text-brand" },
  { tag: "Balanced", Icon: Salad, tint: "bg-ok-soft text-ok" },
];
const rupees = (n: number) => `₹${Math.round(n)}`;

export default function StudentApp() {
  const ready = useStore();
  const [screen, setScreen] = useState<"home" | "menu" | "cart" | "done">("home");
  const [data, setData] = useState<Data | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [meal, setMeal] = useState<Meal | null>(null);
  const [slot, setSlot] = useState(SLOTS[1]);

  useEffect(() => {
    fetch("/api/meals").then((r) => r.json()).then(setData).catch(() => setData({ connected: true, error: "Network error" }));
  }, []);

  const meals = useMemo(
    () => (data?.meals ?? []).filter((m) => (!tag || m.tags.includes(tag)) && (!q || `${m.name} ${m.restaurant}`.toLowerCase().includes(q.toLowerCase()))),
    [data, tag, q],
  );
  if (!ready) return null;

  const me = students().find((s) => s.id === ME)!;
  const order = todaysOrder(ME);
  const verified = me.status === "verified" && !!me.tier;
  const share = verified ? TIERS[me.tier!].share : 1;
  const credit = data?.credit ?? 110;
  const campus = data?.campus ?? "Campus Gate 1";
  const open = (t: string | null) => { setTag(t); setScreen("menu"); };

  function placeOrder() {
    if (!meal || todaysOrder(ME)) return; // one meal credit per student per day
    // Simulated: in production Swiggy applies the CSR-funded credit at checkout. No real Swiggy order is placed.
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    saveOrders([...orders(), { id: crypto.randomUUID(), studentId: ME, meal, pay: Math.round(meal.price * share), slot, pin, at: Date.now() }]);
    setMeal(null);
    setScreen("done");
  }

  const back = (to: typeof screen, title: string, sub?: string) => (
    <header className="bg-white px-4 py-3 flex items-center gap-3 shadow-[0_4px_12px_-8px_rgba(40,44,63,0.25)] z-10">
      <button onClick={() => setScreen(to)} aria-label="Back" className="p-1 -ml-1 text-ink"><ChevronLeft size={24} strokeWidth={2.4} /></button>
      <div className="min-w-0">
        <p className="font-extrabold text-ink leading-tight truncate">{title}</p>
        {sub && <p className="text-xs text-muted truncate">{sub}</p>}
      </div>
    </header>
  );

  return (
    <Shell>
      <div className="flex justify-center px-4 py-8">
        <div className="relative w-full max-w-[392px] h-[800px] bg-white rounded-[44px] shadow-[0_30px_60px_-20px_rgba(2,6,12,0.45)] overflow-hidden flex flex-col ring-[11px] ring-ink">
          <div className="h-7 shrink-0 flex justify-center items-end pb-1 bg-white"><span className="w-24 h-5 rounded-full bg-ink" /></div>

          {/* HOME */}
          {screen === "home" && (
            <>
              <header className="px-4 pt-2 pb-3 flex items-center gap-2">
                <MapPin className="text-brand shrink-0" size={22} strokeWidth={2.4} />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-ink text-lg leading-tight flex items-center gap-0.5">{campus} <ChevronDown size={18} strokeWidth={2.6} /></p>
                  <p className="text-xs text-muted truncate">{me.name} · {me.roll}</p>
                </div>
                <span className="w-10 h-10 rounded-full bg-ink-2 text-white font-bold grid place-items-center">{me.name[0]}</span>
              </header>
              <section className="flex-1 overflow-y-auto px-4 pb-6 space-y-6">
                <button onClick={() => open(null)} className="w-full flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-left text-muted shadow-[0_2px_8px_-4px_rgba(40,44,63,0.2)]">
                  <span className="flex-1">Search for &lsquo;ragi dosa&rsquo;</span><Search size={20} className="text-ink-2" />
                </button>

                <PassCard credit={credit} status={!verified ? me.status : order ? "used" : "active"} tierLabel={verified ? TIERS[me.tier!].label : undefined} />

                {verified && (order ? (
                  <button onClick={() => setScreen("done")} className="w-full rounded-xl bg-ok-soft text-ok-dark px-4 py-3.5 flex items-center gap-3 font-bold">
                    <KeyRound size={20} /> <span className="flex-1 text-left">Today&apos;s pickup PIN is ready</span><ChevronRight size={20} />
                  </button>
                ) : (
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-ink">What&apos;s on your plate today?</h2>
                    <div className="grid grid-cols-4 gap-2 mt-3">
                      {GOALS.map(({ tag: t, Icon, tint }) => (
                        <button key={t} onClick={() => open(t)} className="flex flex-col items-center gap-1.5 group">
                          <span className={`w-[72px] h-[72px] rounded-full grid place-items-center ${tint} transition-transform group-hover:scale-105`}><Icon size={30} strokeWidth={2} /></span>
                          <span className="text-[13px] font-semibold text-ink-2">{t}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-ink">How your pass works</h2>
                  <ul className="mt-3 divide-y divide-line">
                    {[
                      { Icon: ShieldCheck, t: "Verified once by your college", s: "No documents are shared with Swiggy" },
                      { Icon: ShoppingBag, t: "One balanced meal a day", s: "Credit applies at checkout, like any order" },
                      { Icon: KeyRound, t: "Collect with a 4-digit PIN", s: "Same campus-gate counter as everyone" },
                    ].map(({ Icon, t, s }) => (
                      <li key={t} className="flex gap-3 py-3">
                        <Icon size={22} className="text-brand shrink-0 mt-0.5" />
                        <div><p className="font-bold text-ink">{t}</p><p className="text-sm text-muted">{s}</p></div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </>
          )}

          {/* MENU */}
          {screen === "menu" && (
            <>
              {back("home", "Meal Pass meals", `Near ${campus} · up to ${rupees(credit)}`)}
              <div className="px-4 pt-3 pb-2 space-y-3 bg-white">
                <label className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2.5">
                  <Search size={18} className="text-muted" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" aria-label="Search dishes" className="flex-1 bg-transparent outline-none text-ink placeholder:text-muted" />
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4">
                  {GOALS.map(({ tag: t }) => (
                    <button key={t} onClick={() => setTag(tag === t ? null : t)}
                      className={`flex items-center gap-1 px-3.5 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap border shadow-[0_2px_6px_-3px_rgba(40,44,63,0.25)] ${tag === t ? "bg-surface border-ink-2 text-ink" : "bg-white border-line text-ink-2"}`}>
                      {t} {tag === t && <X size={14} />}
                    </button>
                  ))}
                </div>
              </div>
              <section className="flex-1 overflow-y-auto px-4 pb-24">
                {!data && <div className="space-y-6 pt-4">{[0, 1, 2].map((i) => <div key={i} className="h-36 rounded-xl bg-surface animate-pulse" />)}</div>}
                {data && !data.connected && (
                  <div className="text-center pt-12 space-y-4">
                    <UtensilsCrossed size={44} className="mx-auto text-brand" />
                    <p className="font-bold text-ink text-lg">{data.canLogin ? "Link Swiggy to see meals near campus" : "Try the demo with sample dishes"}</p>
                    <p className="text-sm text-muted">{data.canLogin ? "We use Swiggy's live menus to find approved meals that are open now." : "Live Swiggy menus run in the local version. Swiggy has to approve a site before it can offer login."}</p>
                    {data.canLogin && <a href="/api/auth/login" className="inline-block px-6 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold">Connect Swiggy</a>}
                    <button onClick={() => setData({ connected: true, credit: CREDIT, meals: SAMPLE_MEALS, sample: true })} className="block mx-auto px-4 py-3 font-bold text-brand">Use sample dishes</button>
                  </div>
                )}
                {data?.sample && <p className="rounded-xl bg-amber-50 text-amber-700 text-sm font-semibold px-4 py-3 mt-3">Sample dishes, not a live Swiggy menu.</p>}
                {data?.error && <p className="text-red-700 text-sm pt-4">Couldn&apos;t load meals: {data.error}. Refresh the page to try again.</p>}
                {data?.connected && !data.error && meals.length === 0 && <p className="text-muted text-sm pt-6 text-center">No approved meals match. Try another filter.</p>}
                <ul className="divide-y divide-line">
                  {meals.map((m) => {
                    const added = meal?.id === m.id;
                    return (
                      <li key={m.id} className="flex gap-4 py-6">
                        <div className="flex-1 min-w-0">
                          <VegMark veg={m.isVeg} />
                          <p className="text-[17px] font-extrabold text-ink-2 mt-1.5 leading-snug">{m.name}</p>
                          <p className="mt-1 tnum"><span className="font-bold text-ink">{share === 0 ? "₹0" : rupees(m.price * share)}</span> <span className="text-muted line-through text-sm">{rupees(m.price)}</span></p>
                          {m.rating && <p className="text-[13px] font-bold text-ok-dark flex items-center gap-1 mt-1"><Star size={13} fill="currentColor" /> {m.rating}</p>}
                          <p className="text-sm text-muted mt-1 truncate">{m.restaurant}</p>
                          <p className="text-xs font-bold text-brand mt-1.5">{m.tags.join(" · ")}</p>
                        </div>
                        <div className="relative w-[136px] shrink-0 pb-4">
                          {m.image ? <img src={m.image} alt="" className="w-[136px] h-[128px] rounded-xl object-cover bg-surface" /> : <div className="w-[136px] h-[128px] rounded-xl bg-brand-soft grid place-items-center text-brand"><UtensilsCrossed size={32} /></div>}
                          <button onClick={() => setMeal(added ? null : m)} aria-pressed={added}
                            className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[112px] py-2 rounded-lg font-extrabold text-[17px] shadow-[0_3px_8px_rgba(40,44,63,0.2)] border border-line ${added ? "bg-ok text-white border-ok" : "bg-white text-ok hover:bg-surface"}`}>
                            {added ? <span className="flex items-center justify-center gap-1"><Check size={18} strokeWidth={3} /> ADDED</span> : "ADD"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
              {meal && (
                <button onClick={() => setScreen("cart")} className="rise absolute bottom-0 inset-x-0 m-3 rounded-xl bg-ok hover:bg-ok-dark text-white px-4 py-3.5 flex items-center font-bold shadow-lg">
                  <span className="flex-1 text-left">1 item added · {share === 0 ? "₹0 with pass" : rupees(meal.price * share)}</span>
                  <span className="flex items-center gap-1">View Cart <ShoppingBag size={18} /></span>
                </button>
              )}
            </>
          )}

          {/* CART */}
          {screen === "cart" && meal && (
            <>
              {back("menu", meal.restaurant, "Campus batch pickup")}
              <section className="flex-1 overflow-y-auto bg-surface p-3 pb-28 space-y-3">
                <div className="rounded-xl bg-ok-soft text-ok-dark px-4 py-3 flex items-center gap-2 font-bold text-sm">
                  <BadgePercent size={20} /> You save {rupees(meal.price * (1 - share))} on this order with Meal Pass
                </div>
                <div className="card p-4 flex items-start gap-3">
                  <VegMark veg={meal.isVeg} />
                  <p className="flex-1 font-semibold text-ink-2 leading-snug">{meal.name}</p>
                  <span className="px-3 py-1 rounded-lg border border-line text-ok font-bold text-sm">1</span>
                  <span className="tnum text-ink w-12 text-right">{rupees(meal.price)}</span>
                </div>
                <div className="card p-4">
                  <p className="font-bold text-ink flex items-center gap-2"><Clock size={18} className="text-ink-2" /> Pickup slot at {campus}</p>
                  <div className="grid grid-cols-2 gap-2 mt-3" role="radiogroup" aria-label="Pickup slot">
                    {SLOTS.map((s) => (
                      <button key={s} role="radio" aria-checked={slot === s} onClick={() => setSlot(s)}
                        className={`py-2.5 rounded-lg text-sm font-semibold border ${slot === s ? "border-brand bg-brand-soft text-brand" : "border-line text-ink-2"}`}>{s}</button>
                    ))}
                  </div>
                </div>
                <div className="card p-4 text-sm space-y-2 tnum">
                  <p className="font-extrabold text-ink text-base">Bill Details</p>
                  <Row k="Item Total" v={rupees(meal.price)} />
                  <Row k="Campus batch delivery" v="FREE" green />
                  <div className="border-t border-dashed border-line" />
                  <Row k="Meal Pass" v={`−${rupees(meal.price * (1 - share))}`} green />
                  <div className="border-t border-line pt-2"><Row k="TO PAY" v={rupees(meal.price * share)} bold /></div>
                </div>
              </section>
              <div className="absolute bottom-0 inset-x-0 bg-white border-t border-line p-3 flex items-center gap-3">
                <div className="pl-1"><p className="tnum font-extrabold text-ink text-lg leading-tight">{rupees(meal.price * share)}</p><p className="text-[11px] font-bold text-ok">VIEW DETAILED BILL</p></div>
                <button onClick={placeOrder} className="flex-1 py-3.5 rounded-xl bg-ok hover:bg-ok-dark text-white font-extrabold text-[17px]">Place Order</button>
              </div>
            </>
          )}

          {/* ORDER */}
          {screen === "done" && order && (
            <>
              <header className="bg-brand text-white px-4 pt-2 pb-6">
                <button onClick={() => setScreen("home")} aria-label="Back" className="p-1 -ml-1"><ChevronLeft size={24} strokeWidth={2.4} /></button>
                <p className="text-2xl font-extrabold mt-2">{order.collectedAt ? "Meal collected" : "Order confirmed"}</p>
                <p className="text-white/90 text-sm mt-0.5">{campus} counter · {order.slot}</p>
              </header>
              <section className="flex-1 overflow-y-auto bg-surface p-3 -mt-3 space-y-3">
                <div className="card p-5 text-center">
                  <p className="text-sm font-semibold text-muted">Share this PIN at the counter</p>
                  <div className="flex justify-center gap-2 mt-3" aria-label={`PIN ${order.pin.split("").join(" ")}`}>
                    {order.pin.split("").map((d, i) => <span key={i} className="tnum w-12 h-14 rounded-xl bg-surface grid place-items-center text-3xl font-extrabold text-ink">{d}</span>)}
                  </div>
                </div>
                <div className="card p-4">
                  <ol className="space-y-4">
                    {[
                      { Icon: ChefHat, t: "Preparing your meal", s: order.meal.restaurant, done: true },
                      { Icon: Truck, t: "On the campus batch run", s: "Grouped with other campus orders", done: !!order.collectedAt },
                      { Icon: PackageCheck, t: order.collectedAt ? "Collected" : "Ready at gate counter", s: "Show your PIN", done: !!order.collectedAt },
                    ].map(({ Icon, t, s, done }) => (
                      <li key={t} className="flex gap-3 items-center">
                        <span className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${done ? "bg-ok text-white" : "bg-surface text-muted"}`}><Icon size={20} /></span>
                        <div><p className={`font-bold ${done ? "text-ink" : "text-muted"}`}>{t}</p><p className="text-sm text-muted">{s}</p></div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="card p-4 flex items-start gap-3">
                  <VegMark veg={order.meal.isVeg} />
                  <p className="flex-1 font-semibold text-ink-2">{order.meal.name}</p>
                  <span className="tnum font-bold text-ok">{rupees(order.pay)} paid</span>
                </div>
                <p className="text-xs text-muted text-center px-6">Your pass resets at midnight. Unused credit goes back to the meal pool.</p>
              </section>
            </>
          )}
        </div>
      </div>
    </Shell>
  );
}

function PassCard({ credit, status, tierLabel }: { credit: number; status: string; tierLabel?: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink text-white p-5">
      <span aria-hidden className="absolute -right-10 -top-16 w-48 h-48 rounded-full bg-brand/80 blur-2xl" />
      <div className="relative">
        <div className="flex justify-between items-center">
          <p className="font-extrabold tracking-tight text-lg"><span className="text-brand">meal</span>pass</p>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15">
            {status === "pending" ? "Awaiting college" : status === "rejected" ? "Not eligible" : `${tierLabel} · Verified`}
          </span>
        </div>
        {status === "pending" && <p className="text-sm text-white/85 mt-5">Your college is reviewing your application. You&apos;ll hear privately once your pass is active.</p>}
        {status === "rejected" && <p className="text-sm text-white/85 mt-5">Talk to your college nodal officer to appeal confidentially.</p>}
        {(status === "active" || status === "used") && (
          <>
            <p className="text-sm text-white/75 mt-5">{status === "used" ? "Today's meal" : "Today's meal credit"}</p>
            <p className="tnum text-[40px] leading-tight font-extrabold">{status === "used" ? "Claimed" : `₹${credit}`}</p>
            <p className="text-xs text-white/75 mt-1">1 meal a day · resets at midnight</p>
          </>
        )}
      </div>
    </div>
  );
}

function VegMark({ veg }: { veg: boolean }) {
  return (
    <span role="img" aria-label={veg ? "Veg" : "Non-veg"} className={`shrink-0 inline-grid place-items-center w-4 h-4 border-[1.5px] rounded-[3px] ${veg ? "border-ok" : "border-red-700"}`}>
      <span className={`w-2 h-2 rounded-full ${veg ? "bg-ok" : "bg-red-700"}`} />
    </span>
  );
}

function Row({ k, v, green, bold }: { k: string; v: string; green?: boolean; bold?: boolean }) {
  return (
    <div className={`flex justify-between ${bold ? "font-extrabold text-ink text-base" : "text-ink-2"}`}>
      <span>{k}</span><span className={green ? "text-ok font-semibold" : ""}>{v}</span>
    </div>
  );
}
