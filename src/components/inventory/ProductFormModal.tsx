"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import type { Category, Product, ProductFormData } from "@/lib/types";

const emptyForm: ProductFormData = {
  category_id: 0,
  sku: "",
  name: "",
  description: "",
  purchase_price: 0,
  selling_price: 0,
  stock_quantity: 0,
  low_stock_threshold: 10,
};

export function ProductFormModal({
  open,
  product,
  onClose,
  onSaved,
}: {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    apiFetch<{ data: Category[] }>("/categories")
      .then((res) => {
        setCategories(res.data);
        if (!product && res.data[0]) {
          setForm((f) => ({ ...f, category_id: res.data[0].id }));
        }
      })
      .catch(() => setError("Gagal memuat kategori"));
  }, [open, product]);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setForm({
        category_id: product.category_id,
        sku: product.sku,
        name: product.name,
        description: product.description ?? "",
        purchase_price: Number(product.purchase_price),
        selling_price: Number(product.selling_price),
        stock_quantity: product.stock_quantity,
        low_stock_threshold: product.low_stock_threshold,
      });
    } else {
      setForm(emptyForm);
    }
    setError(null);
  }, [open, product]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (product) {
        await apiFetch(`/products/${product.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/products", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-slate-900">
          {product ? "Edit Barang" : "Tambah Barang Baru"}
        </h3>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <Field label="Kategori">
            <select
              required
              value={form.category_id || ""}
              onChange={(e) =>
                setForm({ ...form, category_id: Number(e.target.value) })
              }
              className="input-field"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="SKU">
            <input
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="input-field"
              disabled={!!product}
            />
          </Field>
          <Field label="Nama Barang">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Harga Beli (Rp)">
              <input
                required
                type="number"
                min={0}
                value={form.purchase_price || ""}
                onChange={(e) =>
                  setForm({ ...form, purchase_price: Number(e.target.value) })
                }
                className="input-field"
              />
            </Field>
            <Field label="Harga Jual (Rp)">
              <input
                required
                type="number"
                min={0}
                value={form.selling_price || ""}
                onChange={(e) =>
                  setForm({ ...form, selling_price: Number(e.target.value) })
                }
                className="input-field"
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stok Awal">
              <input
                type="number"
                min={0}
                value={form.stock_quantity}
                onChange={(e) =>
                  setForm({ ...form, stock_quantity: Number(e.target.value) })
                }
                className="input-field"
                disabled={!!product}
              />
            </Field>
            <Field label="Batas Minimum">
              <input
                type="number"
                min={0}
                value={form.low_stock_threshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    low_stock_threshold: Number(e.target.value),
                  })
                }
                className="input-field"
              />
            </Field>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Batal
            </Button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Menyimpan…" : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
