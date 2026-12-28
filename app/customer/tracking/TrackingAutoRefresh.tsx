"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TrackingAutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const intervalId = window.setInterval(() => router.refresh(), 15000);
    return () => window.clearInterval(intervalId);
  }, [router]);

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="rounded-lg border border-[#cfd8d3] bg-white px-4 py-2 text-sm font-semibold text-[#172522] transition hover:border-[#172522]"
    >
      Refresh status
    </button>
  );
}
