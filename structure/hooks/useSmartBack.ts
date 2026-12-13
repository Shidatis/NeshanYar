"use client";

import { useRouter } from "next/navigation";

/**
 * preferFallback: به‌جای history.back به fallback برو.
 * از replace استفاده می‌شود تا با entry قبلی history تداخل/سکته نکند.
 */
export function useSmartBack(
  fallbackHref: string,
  preferFallback: boolean = false,
) {
  const router = useRouter();

  return () => {
    if (preferFallback) {
      router.replace(fallbackHref);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  };
}
