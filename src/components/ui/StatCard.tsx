const accents = {
  indigo: "border-l-indigo-500 bg-gradient-to-br from-indigo-50/80 to-white",
  emerald: "border-l-emerald-500 bg-gradient-to-br from-emerald-50/80 to-white",
  amber: "border-l-amber-500 bg-gradient-to-br from-amber-50/80 to-white",
  rose: "border-l-rose-500 bg-gradient-to-br from-rose-50/80 to-white",
  slate: "border-l-slate-400 bg-white",
};

export function StatCard({
  title,
  value,
  subtitle,
  accent = "slate",
}: {
  title: string;
  value: string;
  subtitle?: string;
  accent?: keyof typeof accents;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 border-l-4 p-5 shadow-sm ${accents[accent]}`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1.5 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
