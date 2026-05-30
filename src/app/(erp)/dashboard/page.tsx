"use client";

import { useCallback, useEffect, useState } from "react";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { TopProductsTable } from "@/components/dashboard/TopProductsTable";
import { InventoryBreakdown } from "@/components/dashboard/InventoryBreakdown";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PeriodFilter } from "@/components/ui/PeriodFilter";
import { StatCard } from "@/components/ui/StatCard";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ReportPeriod, ReportSummary, SalesTrend } from "@/lib/types";
import { useClientDate } from "@/hooks/use-client-date";

export default function DashboardPage() {
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [date, setDate, dateReady] = useClientDate();
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [trend, setTrend] = useState<SalesTrend | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!date) return;
    setLoading(true);
    setError(null);
    const q = `period=${period}&date=${date}`;
    try {
      const [summaryRes, trendRes] = await Promise.all([
        apiFetch<{ data: ReportSummary }>(`/reports/summary?${q}`),
        apiFetch<{ data: SalesTrend }>(`/reports/sales-trend?${q}`),
      ]);
      setSummary(summaryRes.data);
      setTrend(trendRes.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat laporan");
    } finally {
      setLoading(false);
    }
  }, [period, date]);

  useEffect(() => {
    if (dateReady) load();
  }, [load, dateReady]);

  const pl = summary?.profit_loss;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Laporan"
        description="Ringkasan performa bisnis & perputaran inventaris"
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

      {loading && (
        <p className="text-sm text-slate-500">Memuat data laporan…</p>
      )}

      {summary && !loading && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Omzet"
              value={formatCurrency(summary.sales.total_revenue)}
              subtitle={`${formatNumber(summary.sales.transaction_count)} transaksi`}
              accent="indigo"
            />
            <StatCard
              title="Laba Kotor"
              value={formatCurrency(pl?.gross_profit ?? 0)}
              subtitle={`HPP: ${formatCurrency(pl?.total_cogs ?? 0)}`}
              accent="emerald"
            />
            <StatCard
              title="Biaya Operasional"
              value={formatCurrency(pl?.operational_expenses ?? 0)}
              accent="amber"
            />
            <StatCard
              title="Laba Bersih"
              value={formatCurrency(pl?.net_profit ?? 0)}
              subtitle={`${summary.date_from} s/d ${summary.date_to}`}
              accent={(pl?.net_profit ?? 0) >= 0 ? "emerald" : "rose"}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Grafik Penjualan" className="lg:col-span-2">
              <SalesChart data={trend?.buckets ?? []} />
            </Card>
            <Card title="Status Inventaris">
              <InventoryBreakdown inventory={summary.inventory} />
            </Card>
          </div>

          <Card title="Produk Terlaris">
            <TopProductsTable products={summary.top_products} />
          </Card>
        </>
      )}
    </div>
  );
}
