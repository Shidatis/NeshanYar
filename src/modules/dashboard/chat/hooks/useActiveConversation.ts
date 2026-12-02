"use client";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useApiMutation } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";

export function useActiveConversation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeId = searchParams.get("c");

  const { mutate: markAsRead } = useApiMutation({
    url: SendApi.readConversation(""),
    invalidateQueries: [GetApi.conversations.key],
    hasSuccessToast: false,
  });

  const select = useCallback(
    (id: string) => {
      router.push(`${pathname}?c=${id}`, { scroll: false });
      markAsRead(undefined, SendApi.readConversation(id));
    },
    [router, pathname, markAsRead],
  );

  const clear = useCallback(
    () => router.replace(pathname, { scroll: false }),
    [router, pathname],
  );

  return { activeId, select, clear };
}
