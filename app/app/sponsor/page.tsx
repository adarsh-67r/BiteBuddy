"use client";
import { Check, Download } from "lucide-react";
import Shell from "@/components/Shell";
import Stat from "@/components/Stat";
import { VENDORS } from "@/lib/pass";
import { feedback, isActive, isToday, orders, students, useStore } from "@/lib/store";

// Pilot plan from the blueprint: 1,000 students × 100 meal days × ₹95 + 5% ops ≈ ₹1 cr.
// Baseline is a simulated mid-pilot snapshot (day 32); collected demo orders and verifications are added live on top.
const PILOT = { grant: 9975000, avgCredit: 95, opsRate: 0.05, day: 32, days: 100, baseVerified: 941, baseMeals: 27200, month1Meals: 25500, auditQueries: 4, baseFirstYear: 0.46, baseSame: 1182, baseSingledOut: 14 };
const MILESTONES = [{ day: 30, pct: 30 }, { day: 60, pct: 60 }, { day: 90, pct: 90 }, { day: 100, pct: 100 }]; // share of the ₹95 L meal value
const MEAL_VALUE = 9500000;
const AUDIT_RATE = 0.05;
// Simulated start-of-pilot survey. End values stay empty until day 100 so the demo never shows an invented result.
const OUTCOMES = [
  { name: "Food insecurity score", how: "HFIAS survey, 0 to 27, lower is better", start: "9.4" },
  { name: "Students with anaemia", how: "Hb screening", start: "54%" },
  { name: "Class attendance", how: "College records, cohort average", start: "71%" },
];
const lakh = (n: number) => `₹${(n / 100000).toFixed(2)} L`;

export default function SponsorApp() {
  const ready = useStore();
  if (!ready) return null;

  const live = orders().filter((o) => o.collectedAt); // a meal counts only once its PIN is used
  const waiting = orders().filter((o) => !o.collectedAt).length;
  const collectedToday = live.filter((o) => isToday(o.at)).length;
  const studs = students();
  const verified = PILOT.baseVerified + studs.filter(isActive).length;
  const meals = PILOT.baseMeals + live.length;
  const liveMealValue = live.reduce((a, o) => a + (o.meal.price - o.pay), 0);
  const mealSpend = PILOT.baseMeals * PILOT.avgCredit + liveMealValue;
  const ops = mealSpend * PILOT.opsRate;
  const redemption = meals / (verified * PILOT.day);
  const toPlate = mealSpend / (mealSpend + ops);

  const f = feedback();
  const same = PILOT.baseSame + f.same;
  const answers = same + PILOT.baseSingledOut + f.singledOut;
  const released = (MILESTONES.filter((m) => m.day <= PILOT.day).at(-1)?.pct ?? 0) * MEAL_VALUE / 100;
  const month1Value = PILOT.month1Meals * PILOT.avgCredit;
  const months = [
    { label: "Month 1", meals: PILOT.month1Meals, value: month1Value, state: "Matched" },
    { label: "Month 2 so far", meals: meals - PILOT.month1Meals, value: mealSpend - month1Value, state: "Open" },
  ];

  const audited = Math.ceil(PILOT.month1Meals * AUDIT_RATE);
  const csr2 = [
    ["Project", "Campus Meal Pass pilot"],
    ["Schedule VII item", "(i) Eradicating hunger, poverty and malnutrition"],
    ["Amount allocated", lakh(PILOT.grant)],
    ["Amount spent so far", lakh(mealSpend + ops)],
    ["Amount unspent", lakh(PILOT.grant - mealSpend - ops)],
    ["Company CIN, location, implementing agency", "Sponsor to fill in"],
  ];

  const tagCounts: Record<string, number> = { Breakfast: 12290, "Iron+": 8540, Protein: 10320, Balanced: 5290 };
  live.forEach((o) => o.meal.tags.forEach((t) => (tagCounts[t] = (tagCounts[t] ?? 0) + 1)));
  const maxTag = Math.max(...Object.values(tagCounts));

  function exportCsv() {
    // Totals only: the sponsor never receives individual orders.
    const rows = [["metric", "value"],
      ["pilot_day", PILOT.day], ["meals_served", meals], ["verified_students", verified],
      ["redemption_rate_pct", Math.round(redemption * 100)], ["grant_to_plate_pct", Math.round(toPlate * 100)],
      ["meal_spend_inr", Math.round(mealSpend)], ["platform_ops_inr", Math.round(ops)],
      ["balance_inr", Math.round(PILOT.grant - mealSpend - ops)], ["total_grant_inr", PILOT.grant],
      ["milestone_released_inr", released], ["vendors_safety_checked", VENDORS.length], ["orders_awaiting_pickup", waiting],
      ...months.flatMap((m, i) => [[`month_${i + 1}_meals`, m.meals], [`month_${i + 1}_value_inr`, Math.round(m.value)], [`month_${i + 1}_reconciliation`, m.state]]),
      ["month_1_audit_sample", audited], ["month_1_audit_queries_closed", PILOT.auditQueries],
      ...OUTCOMES.flatMap((o) => [[`start_${o.name}`, o.start], [`end_${o.name}`, "Due day 100"]]),
      ...csr2.map(([k, v]) => [`csr2_draft_${k}`, v]),
      ["feedback_answers", answers], ["felt_same_as_any_order_pct", Math.round((same / answers) * 100)],
      ...Object.entries(tagCounts).map(([t, n]) => [`meals_goal_${t}`, n]),
      ["note", "Simulated pilot baseline plus live demo orders"]];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "meal-pass-summary.csv";
    a.click();
  }

  return (
    <Shell>
      <main className="max-w-6xl mx-auto px-5 py-10 space-y-6">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-ink">Pilot impact</h1>
            <p className="text-muted mt-2">Day {PILOT.day} of {PILOT.days} · aggregate data only, never individual orders</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700">Simulated pilot + live demo orders</span>
            <button onClick={exportCsv} className="px-4 py-2.5 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold flex items-center gap-2"><Download size={18} /> Export CSR-2 summary</button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Meals served" value={meals.toLocaleString("en-IN")} hint={`Counted at PIN pickup · ${collectedToday} today in demo`} />
          <Stat label="Verified students" value={verified.toLocaleString("en-IN")} hint="Target ≥ 90% of 1,000 shortlisted" />
          <Stat label="Redemption rate" value={`${Math.round(redemption * 100)}%`} hint="Target ≥ 85% of credited days" ok={redemption >= 0.85} />
          <Stat label="Grant reaching the plate" value={`${Math.round(toPlate * 100)}%`} hint="Target ≥ 95%" ok={toPlate >= 0.95} />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5 space-y-3">
            <p className="font-extrabold text-ink text-lg">Grant utilisation</p>
            <div className="h-4 rounded-full bg-surface overflow-hidden flex" role="img" aria-label={`${lakh(mealSpend)} on meals, ${lakh(ops)} on operations, of ${lakh(PILOT.grant)}`}>
              <div className="bg-ok" style={{ width: `${(mealSpend / PILOT.grant) * 100}%` }} />
              <div className="bg-brand" style={{ width: `${(ops / PILOT.grant) * 100}%` }} />
            </div>
            <div className="text-sm space-y-1.5 tnum">
              <p className="flex justify-between"><span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-ok mr-2" />Spent on meals</span><b>{lakh(mealSpend)}</b></p>
              <p className="flex justify-between"><span><span className="inline-block w-2.5 h-2.5 rounded-sm bg-brand mr-2" />Platform & ops (5%)</span><b>{lakh(ops)}</b></p>
              <p className="flex justify-between text-muted"><span>Balance in escrow</span><b>{lakh(PILOT.grant - mealSpend - ops)}</b></p>
              <p className="flex justify-between text-muted"><span>Total grant</span><b>{lakh(PILOT.grant)}</b></p>
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <p className="font-extrabold text-ink text-lg">Meals by nutrition goal</p>
            {Object.entries(tagCounts).map(([t, n]) => (
              <div key={t} className="text-sm">
                <div className="flex justify-between"><span>{t}</span><b>{n.toLocaleString("en-IN")}</b></div>
                <div className="h-2.5 rounded-full bg-surface mt-1"><div className="h-full rounded-full bg-ok" style={{ width: `${(n / maxTag) * 100}%` }} /></div>
              </div>
            ))}
            <p className="text-xs text-muted">First-year students: {Math.round(PILOT.baseFirstYear * 100)}% of meals · Hb screening at start and end of year</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5">
            <p className="font-extrabold text-ink text-lg">Milestone releases</p>
            <p className="text-sm text-muted mt-1">{lakh(released)} of {lakh(MEAL_VALUE)} meal value released from escrow</p>
            <ol className="grid grid-cols-4 gap-2 mt-4 tnum">
              {MILESTONES.map((m) => {
                const done = m.day <= PILOT.day;
                return (
                  <li key={m.day} className={`rounded-xl p-3 ${done ? "bg-ok-soft text-ok-dark" : "bg-surface text-ink-2"}`}>
                    <p className="text-xs font-semibold">Day {m.day}</p>
                    <p className="text-xl font-extrabold">{m.pct}%</p>
                    <p className="text-xs">{lakh(m.pct * MEAL_VALUE / 100)}</p>
                    <p className="text-xs font-bold mt-1">{done ? "Released" : "Upcoming"}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="card p-5">
            <p className="font-extrabold text-ink text-lg">Student dignity</p>
            <p className="tnum text-[32px] leading-none font-extrabold tracking-tight text-ink mt-4">{((same / answers) * 100).toFixed(1)}%</p>
            <p className="text-sm text-ink-2 mt-2">said pickup felt the same as any other order</p>
            <p className="text-xs text-muted mt-3">{answers.toLocaleString("en-IN")} anonymous answers, {answers - same} felt singled out. No names or orders are attached.</p>
          </div>

          <div className="card p-5 overflow-x-auto">
            <p className="font-extrabold text-ink text-lg">Vendor safety checks</p>
            <p className="text-sm text-muted mt-1">{VENDORS.length} of {VENDORS.length} cleared before launch</p>
            <table className="w-full text-sm mt-3">
              <thead><tr className="text-left text-xs text-muted border-b border-line"><th className="py-2">Vendor</th><th>FSSAI</th><th>Hygiene</th><th>Corrective action</th></tr></thead>
              <tbody>
                {VENDORS.map((v) => (
                  <tr key={v.name} className="border-b border-line last:border-0">
                    <td className="py-2 font-semibold text-ink-2">{v.name}</td>
                    <td><Check size={16} className="text-ok" aria-label="Checked" /></td>
                    <td><Check size={16} className="text-ok" aria-label="Checked" /></td>
                    <td className="text-muted">{v.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card p-5 overflow-x-auto">
            <p className="font-extrabold text-ink text-lg">Monthly reconciliation</p>
            <p className="text-sm text-muted mt-1">Credits matched to PIN pickups and vendor settlement</p>
            <table className="w-full text-sm mt-3 tnum">
              <thead><tr className="text-left text-xs text-muted border-b border-line"><th className="py-2">Period</th><th>PIN pickups</th><th>Credit value</th><th>Status</th></tr></thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.label} className="border-b border-line last:border-0">
                    <td className="py-2 font-semibold text-ink-2">{m.label}</td>
                    <td>{m.meals.toLocaleString("en-IN")}</td>
                    <td>{lakh(m.value)}</td>
                    <td className={`font-bold ${m.state === "Matched" ? "text-ok" : "text-muted"}`}>{m.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-muted mt-3">{waiting} demo {waiting === 1 ? "order" : "orders"} awaiting pickup, not counted yet.</p>
            <p className="font-extrabold text-ink mt-5">External audit sample</p>
            <p className="text-sm text-ink-2 mt-1">5% of month 1: <b>{audited.toLocaleString("en-IN")}</b> meal records checked, {PILOT.auditQueries} queries raised and closed.</p>
            <p className="text-xs text-muted mt-1">Month 2 is sampled when it closes. The auditor sees records; the sponsor sees only this total.</p>
          </div>

          <div className="card p-5 overflow-x-auto">
            <p className="font-extrabold text-ink text-lg">Student outcomes</p>
            <p className="text-sm text-muted mt-1">Measured at the start and end of the pilot</p>
            <table className="w-full text-sm mt-3 tnum">
              <thead><tr className="text-left text-xs text-muted border-b border-line"><th className="py-2">Measure</th><th>Start</th><th>End</th></tr></thead>
              <tbody>
                {OUTCOMES.map((o) => (
                  <tr key={o.name} className="border-b border-line last:border-0">
                    <td className="py-2 pr-3"><span className="font-semibold text-ink-2">{o.name}</span><span className="block text-xs text-muted">{o.how}</span></td>
                    <td className="font-bold text-ink">{o.start}</td>
                    <td className="text-muted whitespace-nowrap">Due day {PILOT.days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card p-5">
            <p className="font-extrabold text-ink text-lg">Form CSR-2 draft figures</p>
            <p className="text-sm text-muted mt-1">To help the sponsor prepare its filing. This is not the official form.</p>
            <dl className="mt-3 text-sm divide-y divide-line tnum">
              {csr2.map(([k, v]) => <div key={k} className="py-2 flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="font-semibold text-ink-2 text-right">{v}</dd></div>)}
            </dl>
          </div>
        </div>
      </main>
    </Shell>
  );
}
