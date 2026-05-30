"use client";

import { useCallback, useEffect, useState } from "react";
import { ProductFormModal } from "@/components/inventory/ProductFormModal";
import { ProductTable } from "@/components/inventory/ProductTable";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { apiFetch } from "@/lib/api";
import type { Paginated, Product, StockStatus } from "@/lib/types";

const statusFilters: { value: "" | StockStatus; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "available", label: "Tersedia" },
  { value: "low_stock", label: "Mendekati Habis" },
  { value: "out_of_stock", label: "Habis" },
];

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [stockStatus, setStockStatus] = useState<"" | StockStatus>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ per_page: "100" });
    if (search) params.set("search", search);
    if (stockStatus) params.set("stock_status", stockStatus);

    try {
      const res = await apiFetch<Paginated<Product>>(
        `/products?${params.toString()}`,
      );
      setProducts(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat inventaris");
    } finally {
      setLoading(false);
    }
  }, [search, stockStatus]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleDelete = async (product: Product) => {
    if (!confirm(`Hapus "${product.name}"?`)) return;
    try {
      await apiFetch(`/products/${product.id}`, { method: "DELETE" });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal menghapus");
    }
  };

  const handleStock = async (product: Product, type: "in" | "out") => {
    const qty = prompt(
      type === "in" ? "Jumlah Stock In:" : "Jumlah Stock Out:",
      "10",
    );
    if (!qty || Number(qty) <= 0) return;
    try {
      await apiFetch(`/products/${product.id}/stock-${type}`, {
        method: "POST",
        body: JSON.stringify({ quantity: Number(qty) }),
      });
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal update stok");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Inventaris"
        description="Kelola barang gudang — CRUD lengkap dengan status stok otomatis"
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            + Tambah Barang
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <input
          type="search"
          placeholder="Cari SKU atau nama barang…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
        />
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {statusFilters.map((f) => (
            <button
              key={f.label}
              type="button"
              onClick={() => setStockStatus(f.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                stockStatus === f.value
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Memuat produk…</p>
      ) : (
        <ProductTable
          products={products}
          onEdit={(p) => {
            setEditing(p);
            setModalOpen(true);
          }}
          onDelete={handleDelete}
          onStockIn={(p) => handleStock(p, "in")}
          onStockOut={(p) => handleStock(p, "out")}
        />
      )}

      <ProductFormModal
        open={modalOpen}
        product={editing}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />

    </div>
  );
}
