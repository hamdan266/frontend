"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ThermalReceipt } from "@/components/pos/ThermalReceipt";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StockBadge } from "@/components/ui/StockBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/lib/receipt-types";
import type { Paginated, PaymentMethod, Product } from "@/lib/types";

type CartLine = { product: Product; quantity: number };

const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Tunai" },
  { value: "transfer", label: "Transfer" },
  { value: "qris", label: "QRIS" },
  { value: "debit", label: "Debit" },
  { value: "credit", label: "Kredit" },
];

export default function PosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [amountPaid, setAmountPaid] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shouldPrintRef = useRef(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Paginated<Product>>("/products?per_page=100");
      setProducts(res.data.filter((p) => p.is_active && p.stock_quantity > 0));
    } catch {
      setError("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (receipt && shouldPrintRef.current) {
      shouldPrintRef.current = false;
      const timer = setTimeout(() => window.print(), 150);
      return () => clearTimeout(timer);
    }
  }, [receipt]);

  const addToCart = (product: Product) => {
    if (product.stock_quantity <= 0) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) return prev;
        return prev.map((l) =>
          l.product.id === product.id
            ? { ...l, quantity: l.quantity + 1 }
            : l,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.product.id !== productId) return l;
          const next = l.quantity + delta;
          if (next <= 0) return null;
          if (next > l.product.stock_quantity) return l;
          return { ...l, quantity: next };
        })
        .filter(Boolean) as CartLine[],
    );
  };

  const total = cart.reduce(
    (sum, l) => sum + Number(l.product.selling_price) * l.quantity,
    0,
  );

  const paidNum = amountPaid ? Number(amountPaid) : 0;
  const changePreview =
    paymentMethod === "cash" && paidNum > 0
      ? Math.max(0, paidNum - total)
      : 0;

  const checkout = async () => {
    if (cart.length === 0) return;

    if (paymentMethod === "cash") {
      if (!amountPaid || paidNum < total) {
        setError(
          `Nominal bayar harus minimal ${formatCurrency(total)}`,
        );
        return;
      }
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await apiFetch<{ data: Receipt }>("/transactions/checkout", {
        method: "POST",
        body: JSON.stringify({
          payment_method: paymentMethod,
          amount_paid:
            paymentMethod === "cash" ? paidNum : total,
          items: cart.map((l) => ({
            product_id: l.product.id,
            quantity: l.quantity,
          })),
        }),
      });

      shouldPrintRef.current = true;
      setReceipt(res.data);
      setSuccessMsg(
        `Transaksi berhasil — Invoice ${res.data.invoice_number}`,
      );
      setCart([]);
      setAmountPaid("");
      await loadProducts();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Transaksi gagal");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title="Point of Sales"
          description="Transaksi kasir — stok & jurnal akuntansi otomatis (database transaction)"
        />

        {successMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            ✓ {successMsg} — Stok dipotong & jurnal dicatat. Struk siap dicetak.
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <h3 className="text-sm font-semibold text-slate-700">Pilih Barang</h3>
            {loading ? (
              <p className="text-sm text-slate-500">Memuat…</p>
            ) : products.length === 0 ? (
              <p className="text-sm text-slate-500">Tidak ada barang tersedia.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToCart(p)}
                    className="rounded-xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition hover:border-violet-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-900">{p.name}</span>
                      <StockBadge status={p.stock_status} />
                    </div>
                    <p className="mt-1 font-mono text-xs text-slate-500">{p.sku}</p>
                    <p className="mt-2 text-lg font-bold text-violet-700">
                      {formatCurrency(Number(p.selling_price))}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Sisa stok: <strong>{p.stock_quantity}</strong>
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Card title="Keranjang" className="lg:sticky lg:top-6 lg:self-start">
            {cart.length === 0 ? (
              <p className="text-sm text-slate-500">Keranjang kosong</p>
            ) : (
              <ul className="space-y-3">
                {cart.map((l) => (
                  <li
                    key={l.product.id}
                    className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3 text-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">
                        {l.product.name}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(l.product.id, -1)}
                          className="h-7 w-7 rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                          −
                        </button>
                        <span className="font-semibold">{l.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(l.product.id, 1)}
                          className="h-7 w-7 rounded border border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 font-semibold text-slate-900">
                      {formatCurrency(
                        Number(l.product.selling_price) * l.quantity,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="flex justify-between text-lg font-bold text-slate-900">
                <span>Total</span>
                <span className="text-indigo-600">{formatCurrency(total)}</span>
              </p>
            </div>

            <label className="mt-4 block text-sm">
              <span className="font-medium text-slate-600">Metode bayar</span>
              <select
                value={paymentMethod}
                onChange={(e) => {
                  setPaymentMethod(e.target.value as PaymentMethod);
                  setAmountPaid("");
                }}
                className="input-field mt-1"
              >
                {paymentMethods.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            {paymentMethod === "cash" && cart.length > 0 && (
              <label className="mt-3 block text-sm">
                <span className="font-medium text-slate-600">Nominal bayar (Rp)</span>
                <input
                  type="number"
                  min={total}
                  step={1000}
                  value={amountPaid}
                  onChange={(e) => setAmountPaid(e.target.value)}
                  placeholder={String(Math.ceil(total / 1000) * 1000)}
                  className="input-field mt-1"
                />
                {paidNum >= total && (
                  <p className="mt-1 text-xs text-emerald-700">
                    Kembalian: {formatCurrency(changePreview)}
                  </p>
                )}
              </label>
            )}

            <button
              type="button"
              disabled={cart.length === 0 || submitting}
              onClick={checkout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Memproses transaksi…
                </>
              ) : (
                "Bayar & Cetak Invoice"
              )}
            </button>
          </Card>
        </div>
      </div>

      <ThermalReceipt receipt={receipt} />
    </>
  );
}
