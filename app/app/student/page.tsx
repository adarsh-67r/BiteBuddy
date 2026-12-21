"use client";
import { useEffect, useMemo, useState } from "react";
import {
  BadgePercent, Bell, Check, ChefHat, ChevronDown, ChevronLeft, ChevronRight, Clock, Droplets, Egg, KeyRound,
  MapPin, PackageCheck, Salad, Search, ShieldCheck, ShoppingBag, Star, Sunrise, Truck, UtensilsCrossed, X,
} from "lucide-react";
import Shell from "@/components/Shell";
import { CREDIT, SAMPLE_MEALS, WEEKLY, type Meal } from "@/lib/pass";
import { TIERS, addOrder, bridgeDaysLeft, feedback, isActive, meId, orders, saveFeedback, saveMe, saveOrders, students, todaysOrder, updateStudent, useStore, weekUsed, type Order, type Student } from "@/lib/store";

type Data = { connected: boolean; canLogin?: boolean; campus?: string; credit?: number; meals?: Meal[]; error?: string; sample?: boolean; restaurants?: number; vetted?: boolean };

const SLOTS = ["8:00–8:30 am", "8:30–9:00 am", "12:30–1:00 pm", "1:00–1:30 pm"];
const GOALS = [
  { tag: "Breakfast", Icon: Sunrise, tint: "bg-amber-50 text-amber-600" },
  { tag: "Iron+", Icon: Droplets, tint: "bg-rose-50 text-rose-600" },
  { tag: "Protein", Icon: Egg, tint: "bg-orange-50 text-brand" },
  { tag: "Balanced", Icon: Salad, tint: "bg-ok-soft text-ok" },
];
const PICKUPS: { id: Order["pickup"]; label: string; hint: string }[] = [
  { id: "gate", label: "Campus gate", hint: "Batched with other orders" },
  { id: "self", label: "Self-pickup", hint: "Collect at the restaurant" },
];
const accountState = (s: Student) => (s.status === "verified" && !isActive(s) ? "Bridge pass ended" : s.status === "verified" ? TIERS[s.tier!].label : s.status === "pending" ? "Awaiting college" : "Not eligible");
const rupees = (n: number) => `₹${Math.round(n)}`;

export default function StudentApp() {
  const ready = useStore();
  const [screen, setScreen] = useState<"home" | "menu" | "cart" | "done">("home");
  const [data, setData] = useState<Data | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [meal, setMeal] = useState<Meal | null>(null);
  const [slot, setSlot] = useState(SLOTS[1]);
  const [pickup, setPickup] = useState<Order["pickup"]>("gate");
  const [appeal, setAppeal] = useState("");

  useEffect(() => {
    fetch("/api/meals").then((r) => r.json()).then(setData).catch(() => setData({ connected: true, error: "Network error" }));
  }, []);

  const meals = useMemo(
    () => (data?.meals ?? []).filter((m) => (!tag || m.tags.includes(tag)) && (!q || `${m.name} ${m.restaurant}`.toLowerCase().includes(q.toLowerCase()))),
    [data, tag, q],
  );
  if (!ready) return null;

  const me = students().find((s) => s.id === meId())!;
  const order = todaysOrder(me.id);
  const recent = orders().filter((o) => o.studentId === me.id && o.collectedAt && o.id !== order?.id).sort((a, b) => b.at - a.at).slice(0, 3);
  const verified = isActive(me);
  const daysLeft = bridgeDaysLeft(me);
  const share = verified ? TIERS[me.tier!].share : 1;
  const credit = data?.credit ?? CREDIT;
  const campus = data?.campus ?? "Campus Gate 1";
  const open = (t: string | null) => { setTag(t); setScreen("menu"); };

  const blocked = !verified ? "Pass not active yet" : order ? "Today's meal already claimed" : null;
  const place = (o: Order) => (o.pickup === "self" ? o.meal.restaurant : `${campus} counter`);

  function switchAccount(id: string) {
    saveMe(id);
    setMeal(null);
    setAppeal("");
    setScreen("home");
  }

  function rate(same: boolean) {
    const f = feedback();
    saveFeedback(same ? { ...f, same: f.same + 1 } : { ...f, singledOut: f.singledOut + 1 });
    saveOrders(orders().map((o) => (o.id === order?.id ? { ...o, rated: true } : o)));
  }

  function placeOrder() {
    if (!meal || blocked) return; // one meal credit per student per day
    // Simulated: in production Swiggy applies the CSR-funded credit at checkout. No real Swiggy order is placed.
    addOrder({ studentId: me.id, meal, pay: Math.round(meal.price * share), slot, pickup });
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
      <div className="flex flex-col items-center gap-5 px-4 py-8">
        <label className="flex items-center gap-2 text-sm font-semibold text-muted">
          Demo account
          <select value={me.id} onChange={(e) => switchAccount(e.target.value)} className="border border-line rounded-lg px-2.5 py-1.5 bg-white font-medium text-ink-2">
            {students().map((s) => <option key={s.id} value={s.id}>{s.name} · {accountState(s)}</option>)}
          </select>
        </label>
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

                {verified && !me.noticeRead && (
                  <div role="status" className="rounded-xl bg-brand-soft px-4 py-3 flex items-start gap-3">
                    <Bell size={20} className="text-brand shrink-0 mt-0.5" />
                    <p className="flex-1 text-sm font-bold text-ink">Your campus meal pass credits for this term are active</p>
                    <button onClick={() => updateStudent(me.id, { noticeRead: true })} aria-label="Dismiss notification" className="text-muted"><X size={18} /></button>
                  </div>
                )}

                <PassCard credit={credit} left={WEEKLY - weekUsed(me.id)} status={me.status === "verified" && !verified ? "ended" : !verified ? me.status : order ? "used" : "active"} tierLabel={verified ? (daysLeft ? `Bridge · ${daysLeft} days left` : TIERS[me.tier!].label) : undefined} />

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

                {me.status === "rejected" && (me.appeal ? (
                  <div className="card p-4"><p className="font-bold text-ink">Appeal sent</p><p className="text-sm text-muted mt-1">Only your college nodal officer can read it. They will review it privately.</p></div>
                ) : (
                  <form className="card p-4 space-y-3" onSubmit={(e) => { e.preventDefault(); updateStudent(me.id, { appeal: appeal.trim() }); setAppeal(""); }}>
                    <label htmlFor="appeal" className="font-bold text-ink block">Appeal privately</label>
                    <textarea id="appeal" value={appeal} onChange={(e) => setAppeal(e.target.value)} maxLength={300} rows={3} placeholder="What should your college look at again?" className="w-full rounded-lg border border-line p-3 text-sm text-ink" />
                    <p className="text-xs text-muted">Only your college nodal officer sees this. Swiggy and the sponsor do not.</p>
                    <button disabled={!appeal.trim()} className="w-full py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold disabled:bg-line disabled:text-muted">Send appeal</button>
                  </form>
                ))}

                {recent.length > 0 && (
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-ink">Recent meals</h2>
                    <ul className="mt-2 divide-y divide-line">
                      {recent.map((o) => (
                        <li key={o.id} className="py-2.5 flex justify-between text-sm">
                          <span className="font-semibold text-ink-2">{o.meal.name}</span>
                          <span className="text-muted">{new Date(o.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h2 className="text-xl font-extrabold tracking-tight text-ink">How your pass works</h2>
                  <ul className="mt-3 divide-y divide-line">
                    {[
                      { Icon: ShieldCheck, t: "Verified once by your college", s: "No documents are shared with Swiggy" },
                      { Icon: ShoppingBag, t: "One balanced meal a day", s: "Credit applies at checkout, like any order" },
                      { Icon: KeyRound, t: "Collect with a 4-digit PIN", s: "At the campus gate or the restaurant" },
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
                {data?.sample && <p className="rounded-xl bg-amber-50 text-amber-700 text-sm font-semibold px-4 py-3 mt-3">Sample dishes, not a live Swiggy menu. <a href="/dishes/CREDITS.txt" target="_blank" className="underline">Photo credits</a></p>}
                {!!data?.restaurants && <p className="rounded-xl bg-surface text-ink-2 text-sm font-semibold px-4 py-3 mt-3">{data.vetted ? `${data.restaurants} partner restaurants` : `Shortlist of ${data.restaurants} restaurants near campus, not yet safety-checked`}</p>}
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
              {back("menu", meal.restaurant, pickup === "self" ? "Self-pickup" : "Campus batch pickup")}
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
                  <p className="font-bold text-ink flex items-center gap-2"><MapPin size={18} className="text-ink-2" /> Where to collect</p>
                  <div className="grid grid-cols-2 gap-2 mt-3" role="radiogroup" aria-label="Pickup place">
                    {PICKUPS.map((p) => (
                      <button key={p.id} role="radio" aria-checked={pickup === p.id} onClick={() => setPickup(p.id)}
                        className={`py-2.5 px-2 rounded-lg text-sm font-semibold border ${pickup === p.id ? "border-brand bg-brand-soft text-brand" : "border-line text-ink-2"}`}>{p.label}<span className="block text-xs font-medium text-muted">{p.hint}</span></button>
                    ))}
                  </div>
                </div>
                <div className="card p-4">
                  <p className="font-bold text-ink flex items-center gap-2"><Clock size={18} className="text-ink-2" /> Pickup slot</p>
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
                  <Row k={pickup === "self" ? "Self-pickup" : "Campus batch delivery"} v="FREE" green />
                  <div className="border-t border-dashed border-line" />
                  <Row k="Meal Pass" v={`−${rupees(meal.price * (1 - share))}`} green />
                  <div className="border-t border-line pt-2"><Row k="TO PAY" v={rupees(meal.price * share)} bold /></div>
                </div>
              </section>
              <div className="absolute bottom-0 inset-x-0 bg-white border-t border-line p-3 flex items-center gap-3">
                <div className="pl-1"><p className="tnum font-extrabold text-ink text-lg leading-tight">{rupees(meal.price * share)}</p><p className="text-[11px] font-bold text-ok">VIEW DETAILED BILL</p></div>
                <button onClick={placeOrder} disabled={!!blocked} className="flex-1 py-3.5 rounded-xl bg-ok hover:bg-ok-dark text-white font-extrabold text-[17px] disabled:bg-line disabled:text-muted disabled:text-sm">{blocked ?? "Place Order"}</button>
              </div>
            </>
          )}

          {/* ORDER */}
          {screen === "done" && order && (
            <>
              <header className="bg-brand text-white px-4 pt-2 pb-6">
                <button onClick={() => setScreen("home")} aria-label="Back" className="p-1 -ml-1"><ChevronLeft size={24} strokeWidth={2.4} /></button>
                <p className="text-2xl font-extrabold mt-2">{order.collectedAt ? "Meal collected" : "Order confirmed"}</p>
                <p className="text-white/90 text-sm mt-0.5">{place(order)} · {order.slot}</p>
              </header>
              <section className="flex-1 overflow-y-auto bg-surface p-3 -mt-3 space-y-3">
                {order.collectedAt && (
                  <div className="card p-4">
                    {order.rated ? <p className="font-bold text-ok-dark">Thanks. Your answer was counted without your name.</p> : (
                      <>
                        <p className="font-bold text-ink">Did pickup feel the same as any other order?</p>
                        <p className="text-xs text-muted mt-1">Anonymous. Only the total is shared.</p>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          <button onClick={() => rate(true)} className="py-2.5 rounded-lg border border-line text-sm font-semibold text-ink-2 hover:border-brand">Yes, the same</button>
                          <button onClick={() => rate(false)} className="py-2.5 rounded-lg border border-line text-sm font-semibold text-ink-2 hover:border-brand">No, I felt singled out</button>
                        </div>
                      </>
                    )}
                  </div>
                )}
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
                      ...(order.pickup === "self" ? [] : [{ Icon: Truck, t: "On the campus batch run", s: "Grouped with other campus orders", done: !!order.collectedAt }]),
                      { Icon: PackageCheck, t: order.collectedAt ? "Collected" : order.pickup === "self" ? "Ready at the restaurant" : "Ready at gate counter", s: "Show your PIN", done: !!order.collectedAt },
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

function PassCard({ credit, left, status, tierLabel }: { credit: number; left: number; status: string; tierLabel?: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink text-white p-5">
      <span aria-hidden className="absolute -right-10 -top-16 w-48 h-48 rounded-full bg-brand/80 blur-2xl" />
      <div className="relative">
        <div className="flex justify-between items-center">
          <p className="font-extrabold tracking-tight text-lg"><span className="text-brand">meal</span>pass</p>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15">
            {status === "pending" ? "Awaiting college" : status === "rejected" ? "Not eligible" : status === "ended" ? "Ended" : `${tierLabel} · Verified`}
          </span>
        </div>
        {status === "pending" && <p className="text-sm text-white/85 mt-5">Your college is reviewing your application. You&apos;ll hear privately once your pass is active.</p>}
        {status === "ended" && <p className="text-sm text-white/85 mt-5">Your 30-day bridge pass has ended. Your college nodal officer can renew it.</p>}
        {status === "rejected" && <p className="text-sm text-white/85 mt-5">You can ask your college to look again, confidentially.</p>}
        {(status === "active" || status === "used") && (
          <>
            <p className="text-sm text-white/75 mt-5">{status === "used" ? "Today's meal" : "Today's meal credit"}</p>
            <p className="tnum text-[40px] leading-tight font-extrabold">{status === "used" ? "Claimed" : `₹${credit}`}</p>
            <p className="text-xs text-white/75 mt-1">1 meal a day · {rupees(left)} of {rupees(WEEKLY)} left this week</p>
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
