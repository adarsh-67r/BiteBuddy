"use client";
import { useState } from "react";
import { Check, Lock, X } from "lucide-react";
import Shell from "@/components/Shell";
import Stat from "@/components/Stat";
import { TIERS, activatePass, bridgeDaysLeft, isActive, students, updateStudent, useStore, type Student, type Tier } from "@/lib/store";

// Blueprint §2a: first-year day scholars are verified first.
const priority = (s: Student) => (s.year === 1 && s.dayScholar ? "High" : s.year === 1 || s.dayScholar ? "Medium" : "Normal");
const RANK = { High: 0, Medium: 1, Normal: 2 };

export default function CollegeApp() {
  const ready = useStore();
  const [tiers, setTiers] = useState<Record<string, Tier>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  if (!ready) return null;

  const list = students();
  const verified = list.filter(isActive).length;
  const pending = list.filter((s) => s.status === "pending").length;
  const rate = Math.round((verified / list.length) * 100);
  const appeals = list.filter((s) => s.status === "rejected" && s.appeal).length;
  const sorted = [...list].sort((a, b) => RANK[priority(a)] - RANK[priority(b)]);

  const reject = (id: string) => updateStudent(id, { status: "rejected", tier: undefined, appeal: undefined });

  return (
    <Shell>
      <main className="max-w-6xl mx-auto px-5 py-10 space-y-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink">Meal Pass verification</h1>
          <p className="text-muted mt-2 flex items-center gap-1.5"><Lock size={15} /> Check documents offline. Swiggy only receives the student ID, tier and validity.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Stat label="Waiting for review" value={pending} />
          <Stat label="Appeals to read" value={appeals} />
          <Stat label="Passes active" value={verified} />
          <Stat label="Verification rate" value={`${rate}%`} hint="Pilot target ≥ 90%" ok={rate >= 90} />
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="text-left text-xs font-bold uppercase tracking-wide text-muted border-b border-line">
                <th className="py-3 pl-5">Student</th><th>Priority</th><th>Documents</th><th>Pass tier</th><th className="pr-5 text-right">Decision</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => (
                <tr key={s.id} className="border-b border-line last:border-0 hover:bg-surface/60">
                  <td className="py-4 pl-5">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-full bg-surface text-ink-2 font-bold grid place-items-center">{s.name[0]}</span>
                      <div><p className="font-bold text-ink">{s.name}</p><p className="text-sm text-muted">{s.roll} · Year {s.year} · {s.dayScholar ? "Day scholar" : "Hostel"}</p></div>
                    </div>
                  </td>
                  <td><span className={`px-2.5 py-1 rounded-full text-xs font-bold ${priority(s) === "High" ? "bg-brand-soft text-brand" : "bg-surface text-muted"}`}>{priority(s)}</span></td>
                  <td className="py-4 pr-4">
                    {s.status === "pending"
                      ? <label className="flex items-center gap-2 cursor-pointer text-ink-2"><input type="checkbox" className="w-4 h-4 accent-brand" checked={!!checked[s.id]} onChange={(e) => setChecked({ ...checked, [s.id]: e.target.checked })} /> EWS/BPL proof seen</label>
                      : <span className="text-muted">On file at college</span>}
                    {s.appeal && <p className="text-sm text-ink-2 mt-1 max-w-56"><b>Appeal:</b> {s.appeal}</p>}
                  </td>
                  <td>
                    {s.status === "pending"
                      ? <select aria-label={`Pass tier for ${s.name}`} value={tiers[s.id] ?? "A"} onChange={(e) => setTiers({ ...tiers, [s.id]: e.target.value as Tier })} className="border border-line rounded-lg px-2.5 py-1.5 bg-white font-medium text-ink-2">
                          {(Object.keys(TIERS) as Tier[]).map((t) => <option key={t} value={t}>{t} · {TIERS[t].label}</option>)}
                        </select>
                      : <span className="font-medium text-ink-2">{s.tier ? `${s.tier} · ${TIERS[s.tier].label}` : "—"}{s.tier === "C" && <span className="block text-sm text-muted">{bridgeDaysLeft(s) ? `${bridgeDaysLeft(s)} days left` : "Ended after 30 days"}</span>}</span>}
                  </td>
                  <td className="pr-5">
                    {s.status === "pending" ? (
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => reject(s.id)} aria-label={`Reject ${s.name}`} className="w-10 h-10 rounded-lg border border-line text-muted grid place-items-center hover:text-red-700 hover:border-red-200"><X size={18} /></button>
                        <button disabled={!checked[s.id]} onClick={() => activatePass(s.id, tiers[s.id] ?? "A")} title={checked[s.id] ? undefined : "Tick documents first"} className="px-4 h-10 rounded-lg bg-ok hover:bg-ok-dark text-white font-bold flex items-center gap-1.5 disabled:bg-line disabled:text-muted"><Check size={18} /> Verify</button>
                      </div>
                    ) : s.status === "rejected" && s.appeal ? (
                      <div className="flex justify-end"><button onClick={() => updateStudent(s.id, { status: "pending" })} className="px-4 h-10 rounded-lg border border-line text-ink-2 font-bold hover:border-brand hover:text-brand">Reopen review</button></div>
                    ) : s.status === "verified" && !isActive(s) ? (
                      <div className="flex justify-end"><button onClick={() => activatePass(s.id, "C")} className="px-4 h-10 rounded-lg border border-line text-ink-2 font-bold hover:border-brand hover:text-brand">Renew 30 days</button></div>
                    ) : (
                      <p className={`text-right font-bold ${s.status === "verified" ? "text-ok" : "text-red-700"}`}>{s.status === "verified" ? "Pass active" : "Not eligible"}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">Re-verification every July. A 30-day bridge pass (Tier C) can be issued any time after a family emergency.</p>
      </main>
    </Shell>
  );
}
