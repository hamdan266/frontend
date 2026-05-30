"use client";

import type { ReportPeriod } from "@/lib/types";

const periods: { value: ReportPeriod; label: string }[] = [
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
  { value: "yearly", label: "Tahunan" },
];

export function PeriodFilter({
  period,
  date,
  onPeriodChange,
  onDateChange,
}: {
  period: ReportPeriod;
  date: string;
  onPeriodChange: (p: ReportPeriod) => void;
  onDateChange: (d: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
      <div>
        <p className="mb-1.5 text-xs font-medium text-slate-500">Periode</p>
        <div className="flex rounded-lg bg-slate-100 p-1">
          {periods.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onPeriodChange(p.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                period === p.value
                  ? "bg-indigo-600 text-white shadow"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-500">Tanggal acuan</span>
        <input
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          suppressHydrationWarning
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
        />
      </label>
    </div>
  );
}
