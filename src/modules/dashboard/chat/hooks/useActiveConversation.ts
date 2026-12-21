"use client";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useApiMutation } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";
import { useUserStore } from "st/store/user";
import { clearConversationUnreadInCache } from "../utils/unreadConversationCount";

const adminConversationId = (pathname: string) => {
  const match = pathname.match(/^\/admin\/conversations\/([^/]+)/);
  return match?.[1] ?? null;
};

export function useActiveConversation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // Dashboard uses ?c=; admin loan chat uses /admin/conversations/:id
  const activeId = searchParams.get("c") ?? adminConversationId(pathname);

  const { mutate: markAsRead } = useApiMutation({
    url: SendApi.readConversation(""),
    invalidateQueries: [GetApi.conversations.key],
    hasSuccessToast: false,
  });

  const select = useCallback(
    (id: string) => {
      router.push(`${pathname}?c=${id}`, { scroll: false });
      const wasUnread = clearConversationUnreadInCache(queryClient, id);
      if (wasUnread) {
        useUserStore.getState().adjustUnreadConversationCount(-1);
      }
      markAsRead(undefined, SendApi.readConversation(id));
    },
    [router, pathname, markAsRead, queryClient],
  );

  const clear = useCallback(
    () => router.replace(pathname, { scroll: false }),
    [router, pathname],
  );

  return { activeId, select, clear };
}
