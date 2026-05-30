import type { PaymentMethod } from "@/lib/types";

export interface ReceiptItem {
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface Receipt {
  invoice_number: string;
  transaction_at: string;
  transaction_at_formatted: string;
  cashier_name: string;
  customer_name?: string | null;
  payment_method: PaymentMethod;
  payment_method_label: string;
  items: ReceiptItem[];
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  change: number;
}
