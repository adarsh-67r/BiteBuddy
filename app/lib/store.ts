// Demo data store shared by the four apps, kept in localStorage so one browser can show the whole flow.
// shortcut: browser-only mock of the college/Swiggy/CSR backends; replace with a real API for a pilot.
import { useSyncExternalStore } from "react";
import type { Meal } from "./pass";

export type Tier = "A" | "B" | "C";
export type Student = { id: string; name: string; roll: string; year: number; dayScholar: boolean; status: "pending" | "verified" | "rejected"; tier?: Tier };
export type Order = { id: string; studentId: string; meal: Meal; pay: number; slot: string; pin: string; at: number; collectedAt?: number };

export const ME = "S5"; // the student shown in the student app; already verified, so the demo can start at ordering

const SEED: Student[] = [
  { id: "S1", name: "Ananya R.", roll: "23CS041", year: 1, dayScholar: true, status: "pending" },
  { id: "S2", name: "Rahul M.", roll: "23ME112", year: 1, dayScholar: true, status: "pending" },
  { id: "S3", name: "Priya K.", roll: "22EC027", year: 2, dayScholar: false, status: "pending" },
  { id: "S4", name: "Imran S.", roll: "24CE009", year: 1, dayScholar: false, status: "pending" },
  { id: "S5", name: "Kavya D.", roll: "21BT033", year: 3, dayScholar: true, status: "verified", tier: "A" },
];

export const TIERS: Record<Tier, { label: string; share: number }> = {
  A: { label: "Full pass", share: 0 }, // student pays 0%
  B: { label: "Half pass", share: 0.5 },
  C: { label: "30-day bridge", share: 0 },
};

const get = <T,>(k: string, d: T): T => {
  if (typeof window === "undefined") return d;
  const v = localStorage.getItem(k);
  return v ? (JSON.parse(v) as T) : d;
};
const set = (k: string, v: unknown) => {
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new Event("mealpass")); // let open screens refresh
};

export const students = () => get<Student[]>("mp-students", SEED);
export const saveStudents = (s: Student[]) => set("mp-students", s);
export const orders = () => get<Order[]>("mp-orders", []);
export const saveOrders = (o: Order[]) => set("mp-orders", o);
export const resetDemo = () => { localStorage.removeItem("mp-students"); localStorage.removeItem("mp-orders"); window.dispatchEvent(new Event("mealpass")); };

export const isToday = (t: number) => new Date(t).toDateString() === new Date().toDateString();
export const todaysOrder = (studentId: string) => orders().find((o) => o.studentId === studentId && isToday(o.at));

// Re-render on changes from this tab ("mealpass") and other tabs ("storage").
export function subscribe(fn: () => void) {
  window.addEventListener("mealpass", fn);
  window.addEventListener("storage", fn);
  return () => { window.removeEventListener("mealpass", fn); window.removeEventListener("storage", fn); };
}

// False during SSR (no localStorage), true in the browser; re-renders on every store change.
let version = 0;
export function useStore() {
  const v = useSyncExternalStore((cb) => subscribe(() => { version++; cb(); }), () => version, () => -1);
  return v >= 0;
}
