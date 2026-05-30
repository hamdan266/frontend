"use client";

import { useCallback, useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { apiFetch } from "@/lib/api";
import { todayLocalIso } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import type {
  Expense,
  ExpenseCategory,
  Paginated,
  PaymentMethod,
} from "@/lib/types";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [form, setForm] = useState({
    expense_category_id: "",
    title: "",
    amount: "",
    expense_date: "",
    payment_method: "cash" as PaymentMethod,
  });
  const [newCategory, setNewCategory] = useState("");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [expRes, catRes] = await Promise.all([
        apiFetch<Paginated<Expense>>("/expenses?per_page=30"),
        apiFetch<{ data: ExpenseCategory[] }>("/expenses/categories"),
      ]);
      setExpenses(expRes.data);
      setCategories(catRes.data);
      setForm((f) => ({
        ...f,
        expense_category_id:
          f.expense_category_id || (catRes.data[0] ? String(catRes.data[0].id) : ""),
        expense_date: f.expense_date || todayLocalIso(),
      }));
    } catch {
      setError("Gagal memuat pengeluaran");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const res = await apiFetch<{ data: ExpenseCategory }>(
        "/expenses/categories",
        {
          method: "POST",
          body: JSON.stringify({ name: newCategory.trim() }),
        },
      );
      setCategories((c) => [...c, res.data]);
      setForm((f) => ({ ...f, expense_category_id: String(res.data.id) }));
      setNewCategory("");
      setShowAddCategory(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal menambah kategori");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await apiFetch("/expenses", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          expense_category_id: Number(form.expense_category_id),
          amount: Number(form.amount),
        }),
      });
      setMessage(
        "Pengeluaran tercatat — memotong laba bersih di Dashboard & jurnal Akuntansi.",
      );
      setForm((f) => ({ ...f, title: "", amount: "" }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengeluaran Operasional"
        description="Biaya harian bisnis — otomatis sinkron ke Dashboard & Akuntansi"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Catat Biaya Baru">
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm">
              <span className="font-medium text-slate-600">Kategori</span>
              <div className="mt-1 flex gap-2">
                <select
                  required
                  value={form.expense_category_id}
                  onChange={(e) =>
                    setForm({ ...form, expense_category_id: e.target.value })
                  }
                  className="input-field flex-1"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddCategory((s) => !s)}
                  className="shrink-0 rounded-lg border border-indigo-200 px-3 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                >
                  + Baru
                </button>
              </div>
              {showAddCategory && (
                <div className="mt-2 flex gap-2">
                  <input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Nama kategori baru"
                    className="input-field flex-1"
                  />
                  <button
                    type="button"
                    onClick={addCategory}
                    className="rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white"
                  >
                    Tambah
                  </button>
                </div>
              )}
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-600">Judul</span>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field mt-1"
                placeholder="Tagihan listrik Mei"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-600">Jumlah (Rp)</span>
              <input
                required
                type="number"
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="input-field mt-1"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-slate-600">Tanggal</span>
              <input
                required
                type="date"
                value={form.expense_date}
                onChange={(e) =>
                  setForm({ ...form, expense_date: e.target.value })
                }
                suppressHydrationWarning
                className="input-field mt-1"
              />
            </label>
            {message && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                {message}
              </p>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? "Menyimpan…" : "Simpan Pengeluaran"}
            </button>
          </form>
        </Card>

        <Card title="Riwayat Terbaru">
          {loading ? (
            <p className="text-sm text-slate-500">Memuat…</p>
          ) : expenses.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada pengeluaran.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expenses.map((ex) => (
                <li
                  key={ex.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div>
                    <p className="font-medium text-slate-900">{ex.title}</p>
                    <p className="text-xs text-slate-500">
                      {ex.category?.name} · {ex.expense_date}
                    </p>
                  </div>
                  <span className="shrink-0 text-base font-bold text-red-600">
                    −{formatCurrency(Number(ex.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
