import { StockBadge, stockQuantityClass } from "@/components/ui/StockBadge";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductTable({
  products,
  onEdit,
  onDelete,
  onStockIn,
  onStockOut,
}: {
  products: Product[];
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onStockIn: (p: Product) => void;
  onStockOut: (p: Product) => void;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-white py-16 text-center text-slate-500">
        Tidak ada produk ditemukan.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Nama Barang</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3 text-right">Stok</th>
              <th className="px-4 py-3 text-right">Harga Beli</th>
              <th className="px-4 py-3 text-right">Harga Jual</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-xs text-slate-600">
                  {p.sku}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {p.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {p.category?.name ?? "—"}
                </td>
                <td className={`px-4 py-3 text-right ${stockQuantityClass(p.stock_status)}`}>
                  {formatNumber(p.stock_quantity)}
                  <span className="text-xs font-normal text-slate-400">
                    {" "}
                    / {formatNumber(p.low_stock_threshold)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-slate-600">
                  {formatCurrency(Number(p.purchase_price))}
                </td>
                <td className="px-4 py-3 text-right font-medium text-slate-900">
                  {formatCurrency(Number(p.selling_price))}
                </td>
                <td className="px-4 py-3">
                  <StockBadge
                    status={p.stock_status}
                    label={p.stock_status_label}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      className="!px-2 !py-1 text-xs"
                      onClick={() => onStockIn(p)}
                    >
                      +In
                    </Button>
                    <Button
                      variant="ghost"
                      className="!px-2 !py-1 text-xs"
                      onClick={() => onStockOut(p)}
                    >
                      -Out
                    </Button>
                    <Button
                      variant="ghost"
                      className="!px-2 !py-1 text-xs"
                      onClick={() => onEdit(p)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="!px-2 !py-1 text-xs text-red-600"
                      onClick={() => onDelete(p)}
                    >
                      Hapus
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
