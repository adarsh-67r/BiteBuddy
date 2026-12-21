// Demo data store shared by the four apps, kept in localStorage so one browser can show the whole flow.
// shortcut: browser-only mock of the college/Swiggy/CSR backends; replace with a real API for a pilot.
import { useSyncExternalStore } from "react";
import { SAMPLE_MEALS, type Meal } from "./pass";

export type Tier = "A" | "B" | "C";
export type Student = {
  id: string; name: string; roll: string; year: number; dayScholar: boolean; status: "pending" | "verified" | "rejected"; tier?: Tier; verifiedAt?: number;
  noticeRead?: boolean; appeal?: string; // appeal text is shown to the college only
};
export type Order = {
  id: string; studentId: string; meal: Meal; pay: number; slot: string; pickup: "gate" | "self"; pin: string; at: number;
  collectedAt?: number; rated?: boolean;
};
export type Feedback = { same: number; singledOut: number }; // counts only, so an answer can't be traced to a student

const DAY = 86400000;
const BRIDGE_DAYS = 30;
// Fictional demo accounts, one for each state worth showing.
const SEED: Student[] = [
  { id: "S1", name: "Ananya R.", roll: "23CS041", year: 1, dayScholar: true, status: "pending" },
  { id: "S2", name: "Rahul M.", roll: "23ME112", year: 1, dayScholar: true, status: "pending" },
  { id: "S3", name: "Priya K.", roll: "22EC027", year: 2, dayScholar: false, status: "pending" },
  { id: "S4", name: "Imran S.", roll: "24CE009", year: 1, dayScholar: false, status: "rejected", appeal: "My income certificate was renewed last week. Please check it again." },
  { id: "S5", name: "Kavya D.", roll: "21BT033", year: 3, dayScholar: true, status: "verified", tier: "A" },
  { id: "S6", name: "Arjun T.", roll: "22ME058", year: 2, dayScholar: true, status: "verified", tier: "B", noticeRead: true },
  { id: "S7", name: "Meera J.", roll: "23EE019", year: 1, dayScholar: true, status: "verified", tier: "A", noticeRead: true },
  { id: "S8", name: "Farhan Q.", roll: "21CS076", year: 3, dayScholar: false, status: "verified", tier: "C", verifiedAt: Date.now() - 12 * DAY, noticeRead: true },
  { id: "S9", name: "Divya N.", roll: "22BT014", year: 2, dayScholar: false, status: "rejected" },
  { id: "S10", name: "Nisha P.", roll: "23CE064", year: 1, dayScholar: false, status: "verified", tier: "C", verifiedAt: Date.now() - 31 * DAY, noticeRead: true },
];

// [student, sample dish, days ago, pickup, PIN, collected]
const SEED_ORDERS: [string, number, number, Order["pickup"], string, boolean][] = [
  ["S5", 0, 1, "gate", "4821", true], ["S5", 2, 2, "gate", "7350", true], ["S5", 1, 3, "self", "1964", true],
  ["S6", 4, 1, "gate", "5207", true], ["S7", 1, 1, "gate", "8136", true], ["S8", 3, 2, "self", "6492", true],
  ["S6", 2, 0, "gate", "3058", false], ["S7", 0, 0, "gate", "9274", true], ["S8", 4, 0, "self", "2716", false],
];
const seedOrders = (): Order[] => SEED_ORDERS.map(([studentId, dish, daysAgo, pickup, pin, collected], i) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const meal = SAMPLE_MEALS[dish];
  const tier = SEED.find((s) => s.id === studentId)!.tier!;
  return {
    id: `seed-${i}`, studentId, meal, pay: Math.round(meal.price * TIERS[tier].share), slot: "8:30–9:00 am", pickup, pin,
    at: d.getTime(), collectedAt: collected ? d.getTime() : undefined, rated: collected && daysAgo > 0,
  };
});

export const TIERS: Record<Tier, { label: string; share: number }> = {
  A: { label: "Full pass", share: 0 }, // student pays 0%
  B: { label: "Half pass", share: 0.5 },
  C: { label: "30-day bridge", share: 0 },
};

// Days left on a bridge pass (0 once it has ended); null for the other tiers.
export const bridgeDaysLeft = (s: Student) => (s.tier === "C" ? Math.max(0, Math.ceil(BRIDGE_DAYS - (Date.now() - (s.verifiedAt ?? 0)) / DAY)) : null);
export const isActive = (s: Student) => s.status === "verified" && bridgeDaysLeft(s) !== 0;

const get = <T,>(k: string, d: T): T => {
  if (typeof window === "undefined") return d;
  const v = localStorage.getItem(k);
  return v ? (JSON.parse(v) as T) : d;
};
const set = (k: string, v: unknown) => {
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new Event("mealpass")); // let open screens refresh
};

// "mp3": bump when the stored shape changes, so old demo data in a browser is ignored.
const KEY = { me: "mp3-me", students: "mp3-students", orders: "mp3-orders", feedback: "mp3-feedback" };
export const meId = () => get<string>(KEY.me, "S5"); // the account open in the student app
export const saveMe = (id: string) => set(KEY.me, id);
export const students = () => get<Student[]>(KEY.students, SEED);
export const saveStudents = (s: Student[]) => set(KEY.students, s);
export const updateStudent = (id: string, change: Partial<Student>) => saveStudents(students().map((s) => (s.id === id ? { ...s, ...change } : s)));
export const orders = () => get<Order[] | null>(KEY.orders, null) ?? seedOrders();
export const activatePass = (id: string, tier: Tier) => updateStudent(id, { status: "verified", tier, verifiedAt: Date.now(), noticeRead: false, appeal: undefined });
export const saveOrders = (o: Order[]) => set(KEY.orders, o);
export function addOrder(o: Pick<Order, "studentId" | "meal" | "pay" | "slot" | "pickup">) {
  let pin: string;
  do pin = String(Math.floor(1000 + Math.random() * 9000)); while (orders().some((x) => x.pin === pin)); // the counter looks orders up by PIN
  saveOrders([...orders(), { ...o, id: crypto.randomUUID(), pin, at: Date.now() }]);
}
export const feedback = () => get<Feedback>(KEY.feedback, { same: 0, singledOut: 0 });
export const saveFeedback = (f: Feedback) => set(KEY.feedback, f);
export const resetDemo = () => { Object.values(KEY).forEach((k) => localStorage.removeItem(k)); window.dispatchEvent(new Event("mealpass")); };

export const isToday = (t: number) => new Date(t).toDateString() === new Date().toDateString();
export const todaysOrder = (studentId: string) => orders().find((o) => o.studentId === studentId && isToday(o.at));

// Credit used since Monday, when the weekly credit renews.
export function weekUsed(studentId: string) {
  const monday = new Date();
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return orders().filter((o) => o.studentId === studentId && o.at >= monday.getTime()).reduce((a, o) => a + o.meal.price - o.pay, 0);
}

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
