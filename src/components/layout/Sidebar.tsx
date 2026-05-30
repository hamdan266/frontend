"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard Laporan" },
  { href: "/inventory", label: "Daftar Inventaris" },
  { href: "/pos", label: "Point of Sales" },
  { href: "/expenses", label: "Pengeluaran" },
  { href: "/accounting", label: "Akuntansi" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      className="flex w-[260px] shrink-0 flex-col text-white"
      style={{ background: "var(--sidebar-bg)" }}
    >
      <div className="border-b border-slate-700/80 px-6 py-6">
        <Image
          src="/images/genuvaly-logo.png"
          alt="Genuvaly"
          width={160}
          height={44}
          priority
          className="h-20 w-auto object-contain object-left"
        />
        <p className="mt-2 text-[11px] text-slate-400">Genuvaly ERP - Retail Inventory System</p>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <p className="border-t border-slate-700/80 px-6 py-4 text-[10px] text-slate-500">
        © Genuvaly Retail ERP
      </p>
    </aside>
  );
}
