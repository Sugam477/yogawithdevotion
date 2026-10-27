"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const REFRESH_INTERVAL_MILLISECONDS = 3000;
// Webhooks usually land within seconds; stop asking after two minutes.
const MAXIMUM_REFRESHES = 40;

/** Re-renders the order page every few seconds until the server says it's paid. */
export function OrderStatusRefresher() {
  const router = useRouter();

  useEffect(() => {
    let refreshCount = 0;
    const intervalId = window.setInterval(() => {
      refreshCount += 1;
      if (refreshCount > MAXIMUM_REFRESHES) {
        window.clearInterval(intervalId);
        return;
      }
      router.refresh();
    }, REFRESH_INTERVAL_MILLISECONDS);
    return () => window.clearInterval(intervalId);
  }, [router]);

  return null;
}
