"use client";

import { useEffect, useState } from "react";
import { todayLocalIso } from "@/lib/date";

/**
 * Tanggal default hanya di-set setelah mount agar tidak memicu hydration mismatch.
 */
export function useClientDate(): [string, (value: string) => void, boolean] {
  const [date, setDate] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setDate(todayLocalIso());
    setReady(true);
  }, []);

  return [date, setDate, ready];
}
