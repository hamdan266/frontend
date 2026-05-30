"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";

const titles: Record<string, string> = {
  "/dashboard": "Dashboard Laporan",
  "/inventory": "Daftar Inventaris / Gudang",
  "/pos": "Point of Sales (POS)",
  "/expenses": "Pengeluaran Operasional",
  "/accounting": "Akuntansi Keuangan",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const title = titles[pathname] ?? "Genuvaly ERP";

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200/80 bg-white px-8 py-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">
            Sistem Enterprise Retail
          </p>
          <p className="text-lg font-semibold text-slate-900">{title}</p>
        </header>
        <main className="flex-1 overflow-auto p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
