export default function Stat({ label, value, hint, ok }: { label: string; value: string | number; hint?: string; ok?: boolean }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="tnum text-[32px] leading-none font-extrabold tracking-tight text-ink mt-2">{value}</p>
      {hint && <p className={`text-xs font-semibold mt-2 ${ok === undefined ? "text-muted" : ok ? "text-ok" : "text-brand"}`}>{hint}</p>}
    </div>
  );
}
