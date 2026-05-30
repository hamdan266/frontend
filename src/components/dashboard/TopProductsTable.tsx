import { formatCurrency, formatNumber } from "@/lib/format";
import type { ReportSummary } from "@/lib/types";

export function TopProductsTable({
  products,
}: {
  products: ReportSummary["top_products"];
}) {
  if (products.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        Belum ada penjualan produk.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="pb-3 font-medium">Produk</th>
            <th className="pb-3 font-medium">SKU</th>
            <th className="pb-3 text-right font-medium">Qty</th>
            <th className="pb-3 text-right font-medium">Omzet</th>
            <th className="pb-3 text-right font-medium">Laba</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((p) => (
            <tr key={`${p.sku}-${p.product_name}`}>
              <td className="py-3 font-medium text-slate-900">
                {p.product_name}
              </td>
              <td className="py-3 text-slate-600">{p.sku}</td>
              <td className="py-3 text-right">{formatNumber(p.total_quantity)}</td>
              <td className="py-3 text-right">
                {formatCurrency(p.total_revenue)}
              </td>
              <td className="py-3 text-right text-emerald-700">
                {formatCurrency(p.total_profit)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
