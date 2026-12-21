import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, GraduationCap, Store } from "lucide-react";
import { Logo, PoweredBySwiggy } from "@/components/Shell";

const FLOW = [
  { href: "/college", Icon: BadgeCheck, title: "College verifies", text: "A nodal officer privately confirms EWS/BPL students and sets a pass tier." },
  { href: "/student", Icon: GraduationCap, title: "Student orders", text: "A daily credit covers one approved, balanced meal from Swiggy restaurants." },
  { href: "/counter", Icon: Store, title: "Counter hands over", text: "Meals arrive in a campus batch and are collected with a 4-digit PIN." },
  { href: "/sponsor", Icon: Building2, title: "Sponsor sees impact", text: "Every rupee is traced to a plate, ready for Form CSR-2 reporting." },
];

// Figures from the Problem Statement & Evidence Brief (selected studies, not national prevalence).
const EVIDENCE = [
  { n: "34.1%", t: "of surveyed students are food insecure" },
  { n: "53–68%", t: "skip breakfast" },
  { n: "53–55%", t: "show anaemia in reported studies" },
];

export default function Landing() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      <header className="max-w-6xl w-full mx-auto px-5 h-20 flex items-center">
        <Logo />
        <Link href="/student" className="ml-auto px-5 py-2.5 rounded-xl bg-ink text-white font-bold hover:bg-ink-2">Open student app</Link>
      </header>

      <section className="bg-brand text-white">
        <div className="max-w-6xl mx-auto px-5 py-20 md:py-28 grid md:grid-cols-[1.4fr_1fr] gap-12 items-end">
          <div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-[-0.03em] leading-[0.95] text-balance">One good meal a day, for every student who needs it.</h1>
            <p className="text-lg md:text-xl mt-6 max-w-xl text-white/90">Campus Meal Pass turns CSR funds into daily meals on Swiggy. Students order like anyone else: no queues, no coupons, no labels.</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/college" className="px-6 py-3.5 rounded-xl bg-white text-brand font-extrabold flex items-center gap-2 hover:bg-brand-soft">Start the demo <ArrowRight size={20} /></Link>
              <Link href="/sponsor" className="px-6 py-3.5 rounded-xl ring-2 ring-white/70 font-bold hover:bg-white/10">See the impact</Link>
            </div>
          </div>
          <dl className="space-y-5 md:border-l md:border-white/30 md:pl-10">
            {EVIDENCE.map((e) => (
              <div key={e.n}>
                <dt className="tnum text-4xl font-extrabold tracking-tight">{e.n}</dt>
                <dd className="text-white/85">{e.t}</dd>
              </div>
            ))}
            <p className="text-xs text-white/70">Source: Problem Statement &amp; Evidence Brief</p>
          </dl>
        </div>
      </section>

      <section className="max-w-6xl w-full mx-auto px-5 py-20">
        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-ink">How a meal reaches a student</h2>
        <ol className="grid md:grid-cols-4 gap-8 mt-10 relative">
          <span aria-hidden className="hidden md:block absolute top-7 left-7 right-7 h-0.5 bg-line" />
          {FLOW.map(({ href, Icon, title, text }) => (
            <li key={href} className="relative">
              <Link href={href} className="group block">
                <span className="w-14 h-14 rounded-2xl bg-brand-soft text-brand grid place-items-center ring-8 ring-white group-hover:bg-brand group-hover:text-white transition-colors"><Icon size={26} /></span>
                <p className="text-xl font-extrabold text-ink mt-5 flex items-center gap-1.5 group-hover:text-brand">{title} <ArrowRight size={18} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" /></p>
                <p className="text-muted mt-1.5">{text}</p>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <footer className="mt-auto py-8 border-t border-line flex justify-center"><PoweredBySwiggy /></footer>
    </main>
  );
}
