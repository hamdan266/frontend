import { StockBadge } from "@/components/ui/StockBadge";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { ReportSummary } from "@/lib/types";

export function InventoryBreakdown({
  inventory,
}: {
  inventory: ReportSummary["inventory"];
}) {
  const rows = [
    { key: "available" as const, count: inventory.status_breakdown.available ?? 0 },
    { key: "low_stock" as const, count: inventory.status_breakdown.low_stock ?? 0 },
    { key: "out_of_stock" as const, count: inventory.status_breakdown.out_of_stock ?? 0 },
  ];

  return (
    <div className="space-y-5">
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/80 px-4 py-3"
        >
          <StockBadge status={row.key} />
          <span className="text-xl font-bold text-slate-900">
            {formatNumber(row.count)}
            <span className="ml-1 text-xs font-normal text-slate-500">produk</span>
          </span>
        </div>
      ))}
      <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Total unit stok</span>
          <span className="font-semibold text-slate-900">
            {formatNumber(inventory.total_stock_units)}
          </span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Nilai persediaan (HPP)</span>
          <span className="font-semibold text-slate-900">
            {formatCurrency(inventory.inventory_value_at_cost)}
          </span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Nilai persediaan (Jual)</span>
          <span className="font-semibold text-indigo-600">
            {formatCurrency(inventory.inventory_value_at_selling)}
          </span>
        </div>
      </div>
    </div>
  );
}
