"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PeriodFilter } from "@/components/ui/PeriodFilter";
import { StatCard } from "@/components/ui/StatCard";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { LedgerData, ReportPeriod } from "@/lib/types";
import { useClientDate } from "@/hooks/use-client-date";

export default function AccountingPage() {
  const [ledger, setLedger] = useState<LedgerData | null>(null);
  const [profitLoss, setProfitLoss] = useState<{
    total_revenue: number;
    total_cogs: number;
    gross_profit: number;
    operational_expenses: number;
    net_profit: number;
  } | null>(null);
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [date, setDate, dateReady] = useClientDate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError(null);
    try {
      const [ledgerRes, plRes] = await Promise.all([
        apiFetch<{ data: LedgerData }>("/accounting/ledger"),
        apiFetch<{ data: typeof profitLoss }>(
          `/accounting/profit-loss?period=${period}&date=${date}`,
        ),
      ]);
      setLedger(ledgerRes.data);
      setProfitLoss(plRes.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat akuntansi");
    } finally {
      setLoading(false);
    }
  }, [period, date]);

  useEffect(() => {
    if (dateReady) load();
  }, [load, dateReady]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Akuntansi Keuangan"
        description="Buku besar (General Ledger) — pemasukan vs pengeluaran & laba/rugi"
        action={
          <PeriodFilter
            period={period}
            date={date}
            onPeriodChange={setPeriod}
            onDateChange={setDate}
          />
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-slate-500">Memuat…</p>}

      {profitLoss && !loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Pendapatan"
            value={formatCurrency(profitLoss.total_revenue)}
            accent="indigo"
          />
          <StatCard
            title="HPP"
            value={formatCurrency(profitLoss.total_cogs)}
            accent="slate"
          />
          <StatCard
            title="Laba Kotor"
            value={formatCurrency(profitLoss.gross_profit)}
            accent="emerald"
          />
          <StatCard
            title="Biaya Operasional"
            value={formatCurrency(profitLoss.operational_expenses)}
            accent="amber"
          />
          <StatCard
            title="Laba Bersih"
            value={formatCurrency(profitLoss.net_profit)}
            accent={profitLoss.net_profit >= 0 ? "emerald" : "rose"}
          />
        </div>
      )}

      {ledger && !loading && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Saldo Akun (Chart of Accounts)">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase text-slate-500">
                    <th className="pb-2">Kode</th>
                    <th className="pb-2">Nama Akun</th>
                    <th className="pb-2 text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ledger.accounts.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 font-mono text-xs text-indigo-600">
                        {a.code}
                      </td>
                      <td className="py-2.5 text-slate-800">{a.name}</td>
                      <td
                        className={`py-2.5 text-right font-semibold ${
                          a.balance < 0 ? "text-red-600" : "text-slate-900"
                        }`}
                      >
                        {formatCurrency(a.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Jurnal Buku Besar Terbaru">
            {ledger.recent_entries.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada jurnal. Lakukan penjualan di POS atau catat pengeluaran.
              </p>
            ) : (
              <ul className="max-h-[420px] space-y-2 overflow-y-auto">
                {ledger.recent_entries.map((e) => (
                  <li
                    key={e.id}
                    className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2.5 text-sm"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-slate-800">
                        {e.account_code} · {e.account_name}
                      </span>
                      <span
                        className={`shrink-0 font-bold ${
                          e.entry_type === "debit"
                            ? "text-indigo-600"
                            : "text-emerald-600"
                        }`}
                      >
                        {e.entry_type === "debit" ? "Debit" : "Kredit"}{" "}
                        {formatCurrency(e.amount)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{e.description}</p>
                    <p className="text-[10px] text-slate-400">{e.entry_date}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
