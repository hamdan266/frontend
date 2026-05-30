import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/lib/receipt-types";

export function ThermalReceipt({ receipt }: { receipt: Receipt | null }) {
  if (!receipt) return null;

  return (
    <div
      id="thermal-receipt"
      className="thermal-receipt hidden print:block"
    >
      <div className="receipt-paper mx-auto w-[80mm] bg-white p-3 font-mono text-[11px] leading-snug text-black">
        <div className="border-b border-dashed border-black pb-2 text-center">
          <p className="text-sm font-bold tracking-wider">GENUVALY</p>
          <p className="text-[10px]">Retail Inventory System</p>
        </div>

        <div className="border-b border-dashed border-black py-2">
          <p>No: {receipt.invoice_number}</p>
          <p>{receipt.transaction_at_formatted}</p>
          <p>Kasir: {receipt.cashier_name}</p>
          <p>Bayar: {receipt.payment_method_label}</p>
        </div>

        <div className="border-b border-dashed border-black py-2">
          {receipt.items.map((item, i) => (
            <div key={`${item.sku}-${i}`} className="mb-2">
              <p className="font-semibold">{item.product_name}</p>
              <p className="text-[10px] text-gray-600">{item.sku}</p>
              <div className="flex justify-between">
                <span>
                  {item.quantity} x {formatCurrency(item.unit_price)}
                </span>
                <span>{formatCurrency(item.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-0.5 border-b border-dashed border-black py-2">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(receipt.subtotal)}</span>
          </div>
          {receipt.discount_amount > 0 && (
            <div className="flex justify-between">
              <span>Diskon</span>
              <span>-{formatCurrency(receipt.discount_amount)}</span>
            </div>
          )}
          {receipt.tax_amount > 0 && (
            <div className="flex justify-between">
              <span>Pajak</span>
              <span>{formatCurrency(receipt.tax_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold">
            <span>TOTAL</span>
            <span>{formatCurrency(receipt.total_amount)}</span>
          </div>
        </div>

        <div className="space-y-0.5 py-2">
          <div className="flex justify-between">
            <span>Bayar</span>
            <span>{formatCurrency(receipt.amount_paid)}</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Kembalian</span>
            <span>{formatCurrency(receipt.change)}</span>
          </div>
        </div>

        <p className="border-t border-dashed border-black pt-2 text-center text-[10px]">
          Terima kasih atas kunjungan Anda
        </p>
      </div>
    </div>
  );
}
