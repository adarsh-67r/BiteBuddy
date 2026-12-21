"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, Building2, GraduationCap, RotateCcw, Store } from "lucide-react";
import { resetDemo } from "@/lib/store";

const APPS = [
  { href: "/student", label: "Student", Icon: GraduationCap },
  { href: "/college", label: "College", Icon: BadgeCheck },
  { href: "/counter", label: "Counter", Icon: Store },
  { href: "/sponsor", label: "CSR Sponsor", Icon: Building2 },
];

export function PoweredBySwiggy() {
  return (
    <div className="flex items-center gap-2">
      <img src="/swiggy-logo.png" alt="" className="h-8 w-auto" />
      <span className="text-base font-medium text-ink-2">Powered by Swiggy</span>
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="BiteBuddy home">
      <img src="/icon.svg" alt="" className="w-9 h-9" />
      <span className="leading-tight">
        <span className="block font-extrabold text-lg text-ink tracking-tight">BiteBuddy</span>
        <span className="block text-[11px] font-semibold text-muted -mt-0.5">Campus Meal Pass</span>
      </span>
    </Link>
  );
}

// Demo chrome: switch between the four apps of the Campus Meal Pass.
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white sticky top-0 z-20 shadow-[0_15px_40px_-20px_rgba(40,44,63,0.15)]">
        <div className="max-w-6xl mx-auto px-5 h-20 flex items-center gap-8">
          <Logo />
          <div className="ml-auto flex items-center gap-1 md:gap-6 overflow-x-auto">
            {APPS.map(({ href, label, Icon }) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
                className={`flex items-center gap-2 px-2 py-2 text-[15px] font-semibold whitespace-nowrap transition-colors ${path === href ? "text-brand" : "text-ink-2 hover:text-brand"}`}>
                <Icon size={19} strokeWidth={2.2} /> {label}
              </Link>
            ))}
            <button onClick={resetDemo} className="flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-muted hover:text-brand whitespace-nowrap">
              <RotateCcw size={15} /> Reset
            </button>
          </div>
        </div>
      </nav>
      <div className="flex-1">{children}</div>
      <footer className="py-6 flex justify-center"><PoweredBySwiggy /></footer>
    </div>
  );
}
