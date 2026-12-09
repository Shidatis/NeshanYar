import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import { GetApi } from "st/constants/api";
import type { Conversation } from "../types/chat";

type ConversationsPage = {
  data?: {
    items?: Conversation[];
  };
};

const isUnreadConversation = (conversation: Conversation | undefined) =>
  Boolean(conversation?.isUnread);

export function isConversationUnreadInCache(
  queryClient: QueryClient,
  conversationId: string,
): boolean {
  const detailQueries = queryClient.getQueriesData<{ data: Conversation }>({
    queryKey: GetApi.conversationDetail.key(conversationId),
    exact: false,
  });
  for (const [, value] of detailQueries) {
    if (isUnreadConversation(value?.data)) return true;
  }

  const listQueries = queryClient.getQueriesData<
    InfiniteData<ConversationsPage>
  >({
    queryKey: GetApi.conversations.key,
    exact: false,
  });
  for (const [, value] of listQueries) {
    for (const page of value?.pages ?? []) {
      const match = page?.data?.items?.find(
        (item) => item.id === conversationId,
      );
      if (isUnreadConversation(match)) return true;
    }
  }

  return false;
}

/** Clears unread flags in cache. Returns true if it was unread before. */
export function clearConversationUnreadInCache(
  queryClient: QueryClient,
  conversationId: string,
): boolean {
  let wasUnread = false;

  queryClient.setQueriesData<InfiniteData<ConversationsPage>>(
    { queryKey: GetApi.conversations.key, exact: false },
    (old) => {
      if (!old?.pages) return old;
      let listChanged = false;
      const pages = old.pages.map((page) => {
        const items = page?.data?.items;
        if (!Array.isArray(items)) return page;
        let pageChanged = false;
        const nextItems = items.map((item) => {
          if (item.id !== conversationId || !item.isUnread) return item;
          wasUnread = true;
          pageChanged = true;
          return { ...item, isUnread: false, unreadCount: 0 };
        });
        if (!pageChanged) return page;
        listChanged = true;
        return {
          ...page,
          data: {
            ...page.data,
            items: nextItems,
          },
        };
      });
      return listChanged ? { ...old, pages } : old;
    },
  );

  queryClient.setQueriesData<{ data: Conversation }>(
    { queryKey: GetApi.conversationDetail.key(conversationId), exact: false },
    (old) => {
      if (!old?.data?.isUnread) return old;
      wasUnread = true;
      return {
        ...old,
        data: {
          ...old.data,
          isUnread: false,
          unreadCount: 0,
        },
      };
    },
  );

  return wasUnread;
}
