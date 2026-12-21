"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { GetApi, SendApi } from "st/constants/api";
import { api } from "st/lib/api";
import { useUserStore } from "st/store/user";
import { useChatSocket } from "../ChatSocketProvider";
import type {
  ChatEvent,
  Conversation,
  CustomerConversation,
  Message,
} from "../types/chat";
import {
  clearConversationUnreadInCache,
  isConversationUnreadInCache,
} from "../utils/unreadConversationCount";

const invalidate = (
  queryClient: ReturnType<typeof useQueryClient>,
  queryKey: readonly unknown[],
) => {
  void queryClient.invalidateQueries({
    queryKey,
    exact: false,
    refetchType: "active",
  });
};

const appendMessage = <T extends { messages: Message[] }>(
  current: T,
  message: Message,
): T => {
  if (current.messages.some((item) => item.id === message.id)) return current;
  return {
    ...current,
    messages: [...current.messages, message],
  };
};

const patchStaffConversation = (
  queryClient: ReturnType<typeof useQueryClient>,
  message: Message,
  options?: { keepRead?: boolean },
) => {
  queryClient.setQueriesData<{ data: Conversation }>(
    { queryKey: GetApi.conversationDetail.key(message.conversationId), exact: false },
    (old) => {
      if (!old?.data) return old;
      const data = appendMessage(old.data, message);
      const isUnread = options?.keepRead
        ? false
        : message.authorSide === "customer"
          ? true
          : data.isUnread;
      return {
        ...old,
        data: {
          ...data,
          lastMessageAt: message.createdAt,
          lastMessagePreview: message.body || data.lastMessagePreview,
          isUnread,
          unreadCount: isUnread ? data.unreadCount : 0,
        },
      };
    },
  );
};

const patchCustomerConversation = (
  queryClient: ReturnType<typeof useQueryClient>,
  token: string,
  message: Message,
) => {
  queryClient.setQueriesData<{ data: CustomerConversation }>(
    { queryKey: GetApi.publicConversations.key(token), exact: false },
    (old) => {
      if (!old?.data) return old;
      return {
        ...old,
        data: appendMessage(old.data, message),
      };
    },
  );
};

const invalidateConversation = (
  queryClient: ReturnType<typeof useQueryClient>,
  conversationId?: string,
) => {
  invalidate(queryClient, GetApi.conversations.key);
  if (conversationId) {
    invalidate(queryClient, GetApi.conversationDetail.key(conversationId));
    invalidate(queryClient, GetApi.conversationFiles.key(conversationId));
    return;
  }
  void queryClient.invalidateQueries({
    predicate: (query) =>
      query.queryKey.some(
        (part) =>
          typeof part === "string" &&
          part.startsWith("/conversations/") &&
          part !== "/conversations",
      ),
    refetchType: "active",
  });
};

/** Staff: refresh open conversation + conversation list on live events. */
export function useStaffChatRealtime(activeConversationId?: string | null) {
  const { subscribe } = useChatSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    return subscribe((event: ChatEvent) => {
      if (event.type === "message.created") {
        const { message } = event;
        const isCustomerMessage = message.authorSide === "customer";
        const isActiveConversation =
          Boolean(activeConversationId) &&
          message.conversationId === activeConversationId;

        if (isCustomerMessage && isActiveConversation) {
          void api(SendApi.readConversation(message.conversationId), {
            method: "POST",
          }).catch(() => undefined);
          clearConversationUnreadInCache(queryClient, message.conversationId);
          patchStaffConversation(queryClient, message, { keepRead: true });
        } else {
          if (isCustomerMessage) {
            const alreadyUnread = isConversationUnreadInCache(
              queryClient,
              message.conversationId,
            );
            if (!alreadyUnread) {
              useUserStore.getState().adjustUnreadConversationCount(1);
            }
          }
          patchStaffConversation(queryClient, message);
        }

        invalidateConversation(queryClient, message.conversationId);
        return;
      }

      if (event.type === "message.read") {
        invalidateConversation(queryClient, event.conversationId);
        return;
      }

      if (event.type === "conversation.updated") {
        invalidateConversation(queryClient, event.conversationId);
      }
    });
  }, [subscribe, queryClient, activeConversationId]);
}

const patchAdminLoanChat = (
  queryClient: ReturnType<typeof useQueryClient>,
  loanId: string,
  message: Message,
) => {
  queryClient.setQueriesData<{ data: { messages?: Message[] } | Message[] }>(
    { queryKey: GetApi.adminLoanChats.key(loanId), exact: false },
    (old) => {
      if (!old?.data) return old;
      if (Array.isArray(old.data)) {
        if (old.data.some((item) => item.id === message.id)) return old;
        return { ...old, data: [...old.data, message] };
      }
      const messages = old.data.messages ?? [];
      if (messages.some((item) => item.id === message.id)) return old;
      return {
        ...old,
        data: {
          ...old.data,
          messages: [...messages, message],
        },
      };
    },
  );
};

/** Admin loan chat: keep `/admin/loans/:id/chat` in sync with socket events. */
export function useAdminLoanChatRealtime(loanId: string) {
  const { subscribe } = useChatSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!loanId) return;
    return subscribe((event: ChatEvent) => {
      if (event.type === "message.created") {
        patchAdminLoanChat(queryClient, loanId, event.message);
        invalidate(queryClient, GetApi.adminLoanChats.key(loanId));
        return;
      }

      if (
        event.type === "message.read" ||
        event.type === "conversation.updated"
      ) {
        invalidate(queryClient, GetApi.adminLoanChats.key(loanId));
      }
    });
  }, [subscribe, queryClient, loanId]);
}

/** Customer invite link: refresh public conversation on live events. */
export function useCustomerChatRealtime(token: string) {
  const { subscribe } = useChatSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    return subscribe((event: ChatEvent) => {
      if (event.type === "message.created") {
        patchCustomerConversation(queryClient, token, event.message);
        invalidate(queryClient, GetApi.publicConversations.key(token));
        return;
      }

      if (
        event.type === "message.read" ||
        event.type === "conversation.updated"
      ) {
        invalidate(queryClient, GetApi.publicConversations.key(token));
      }
    });
  }, [subscribe, queryClient, token]);
}
