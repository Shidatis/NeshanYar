"use client";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function useActiveConversation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeId = searchParams.get("c");

  const select = useCallback(
    (id: string) => router.push(`${pathname}?c=${id}`, { scroll: false }),
    [router, pathname],
  );
  const clear = useCallback(
    () => router.replace(pathname, { scroll: false }),
    [router, pathname],
  );

  return { activeId, select, clear };
}
