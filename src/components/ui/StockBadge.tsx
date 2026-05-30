import type { StockStatus } from "@/lib/types";

const styles: Record<StockStatus, string> = {
  available: "bg-emerald-100 text-emerald-800 ring-emerald-500/30",
  low_stock: "bg-amber-100 text-amber-800 ring-amber-500/30",
  out_of_stock: "bg-red-100 text-red-800 ring-red-500/30",
};

const labels: Record<StockStatus, string> = {
  available: "Stok Tersedia",
  low_stock: "Mendekati Habis",
  out_of_stock: "Habis",
};

export function StockBadge({
  status,
  label,
}: {
  status: StockStatus;
  label?: string;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {label ?? labels[status]}
    </span>
  );
}

export function stockQuantityClass(status: StockStatus): string {
  if (status === "out_of_stock") return "font-bold text-red-600";
  if (status === "low_stock") return "font-bold text-amber-600";
  return "font-medium text-slate-800";
}
