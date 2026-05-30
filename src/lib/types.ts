export type StockStatus = "available" | "low_stock" | "out_of_stock";
export type ReportPeriod = "daily" | "weekly" | "monthly" | "yearly";
export type PaymentMethod = "cash" | "transfer" | "qris" | "debit" | "credit";

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  sku: string;
  name: string;
  description?: string | null;
  purchase_price: string;
  selling_price: string;
  stock_quantity: number;
  low_stock_threshold: number;
  stock_status: StockStatus;
  stock_status_label: string;
  is_active: boolean;
}

export interface Paginated<T> {
  data: T[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ReportSummary {
  period: ReportPeriod;
  date_from: string;
  date_to: string;
  sales: {
    transaction_count: number;
    total_revenue: number;
    average_transaction: number;
  };
  profit_loss: {
    total_revenue: number;
    total_cogs: number;
    gross_profit: number;
    operational_expenses: number;
    net_profit: number;
  };
  top_products: Array<{
    product_id: number | null;
    product_name: string;
    sku: string;
    total_quantity: number;
    total_revenue: number;
    total_profit: number;
  }>;
  inventory: {
    total_products: number;
    total_stock_units: number;
    inventory_value_at_cost: number;
    inventory_value_at_selling: number;
    status_breakdown: Record<StockStatus, number>;
  };
}

export interface SalesTrend {
  period: ReportPeriod;
  date_from: string;
  date_to: string;
  buckets: Array<{
    label: string;
    revenue: number;
    transactions: number;
  }>;
}

export interface ExpenseCategory {
  id: number;
  name: string;
  code: string;
}

export interface Expense {
  id: number;
  title: string;
  amount: string;
  expense_date: string;
  category?: ExpenseCategory;
  payment_method: PaymentMethod;
}

export interface LedgerData {
  accounts: Array<{
    id: number;
    code: string;
    name: string;
    type: string;
    balance: number;
  }>;
  recent_entries: Array<{
    id: number;
    entry_date: string;
    account_code: string;
    account_name: string;
    entry_type: "debit" | "credit";
    amount: number;
    description: string;
  }>;
}

export interface Sale {
  id: number;
  invoice_number: string;
  total_amount: string;
  gross_profit: string;
  payment_method: PaymentMethod;
  transaction_at: string;
}

export interface ProductFormData {
  category_id: number;
  sku: string;
  name: string;
  description: string;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
}
