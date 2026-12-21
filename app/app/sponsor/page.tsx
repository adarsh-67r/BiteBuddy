"use client";
import { Download } from "lucide-react";
import Shell from "@/components/Shell";
import Stat from "@/components/Stat";
import { orders, students, useStore } from "@/lib/store";

// Pilot plan from the blueprint: 1,000 students × 100 meal days × ₹95 + 5% ops ≈ ₹1 cr.
// Baseline is a simulated mid-pilot snapshot (day 37); demo orders and verifications are added live on top.
const PILOT = { grant: 9975000, avgCredit: 95, opsRate: 0.05, day: 37, days: 100, baseVerified: 941, baseMeals: 31450, baseFirstYear: 0.46 };
const lakh = (n: number) => `₹${(n / 100000).toFixed(2)} L`;

export default function SponsorApp() {
  const ready = useStore();
  if (!ready) return null;

  const live = orders();
  const studs = students();
  const verified = PILOT.baseVerified + studs.filter((s) => s.status === "verified").length;
  const meals = PILOT.baseMeals + live.length;
  const liveMealValue = live.reduce((a, o) => a + (o.meal.price - o.pay), 0);
  const mealSpend = PILOT.baseMeals * PILOT.avgCredit + liveMealValue;
  const ops = mealSpend * PILOT.opsRate;
  const redemption = meals / (verified * PILOT.day);
  const toPlate = mealSpend / (mealSpend + ops);

  const tagCounts: Record<string, number> = { Breakfast: 14210, "Iron+": 9870, Protein: 11930, Balanced: 6120 };
  live.forEach((o) => o.meal.tags.forEach((t) => (tagCounts[t] = (tagCounts[t] ?? 0) + 1)));
  const maxTag = Math.max(...Object.values(tagCounts));

  function exportCsv() {
    // Totals only: the sponsor never receives individual orders.
    const rows = [["metric", "value"],
      ["pilot_day", PILOT.day], ["meals_served", meals], ["verified_students", verified],
      ["redemption_rate_pct", Math.round(redemption * 100)], ["grant_to_plate_pct", Math.round(toPlate * 100)],
      ["meal_spend_inr", Math.round(mealSpend)], ["platform_ops_inr", Math.round(ops)],
      ["balance_inr", Math.round(PILOT.grant - mealSpend - ops)], ["total_grant_inr", PILOT.grant],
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
          <Stat label="Meals served" value={meals.toLocaleString("en-IN")} hint={`${live.length} today in demo`} />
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
      </main>
    </Shell>
  );
}
