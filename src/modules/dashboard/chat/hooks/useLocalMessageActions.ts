"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import type { Message } from "../types/chat";

type LikeMode = "staff" | "customer" | "admin";

type Options = {
  /** Public invite token for customers; loan ID for admins. */
  getTargetId?: () => string | undefined;
  mode?: LikeMode;
  invalidateQueries?: readonly (readonly unknown[])[];
};

type PendingLike = { liked: boolean; count: number };

/** Keep optimistic values only until the affected server queries refresh. */
export const useLocalMessageActions = (options: Options = {}) => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [pendingLikes, setPendingLikes] = useState<Record<string, PendingLike>>(
    {},
  );
  const pendingIds = useRef(new Set<string>());
  const { mutateAsync } = useApiMutation<unknown, undefined>({
    url: "",
    method: "POST",
    hasSuccessToast: false,
  });

  const clearReply = () => setReplyTo(null);
  const serverLiked = (message: Message) =>
    message.likedByMe ??
    (options.mode === "customer"
      ? message.likedByCustomer
      : message.likedByStaff) ??
    false;

  const isMessageLiked = (message: Message) =>
    pendingLikes[message.id]?.liked ?? serverLiked(message);

  const getMessageLikeCount = (message: Message) =>
    pendingLikes[message.id]?.count ?? message.likeCount ?? 0;

  const toggleLike = async (messageId: string, message: Message) => {
    if (pendingIds.current.has(messageId)) return;
    const targetId =
      options.mode === "customer" || options.mode === "admin"
        ? options.getTargetId?.()
        : message.conversationId;
    if (!targetId) {
      showToast({
        type: "error",
        content: "شناسه گفتگو برای ثبت پسند در دسترس نیست.",
      });
      return;
    }

    const willLike = !isMessageLiked(message);
    const keys = options.invalidateQueries ?? [];
    const url =
      options.mode === "customer"
        ? SendApi.publicAddOrRemoveLike(targetId, messageId)
        : options.mode === "admin"
          ? SendApi.adminLoanLike(targetId, messageId)
          : SendApi.addOrRemoveLike(targetId, messageId);

    pendingIds.current.add(messageId);
    setPendingLikes((prev) => ({
      ...prev,
      [messageId]: {
        liked: willLike,
        count: Math.max(0, getMessageLikeCount(message) + (willLike ? 1 : -1)),
      },
    }));

    try {
      await mutateAsync({ body: undefined, url });
    } catch {
      // useApiMutation displays the API error; remove this message's override below.
    } finally {
      // Refresh even after a failed request: its result may have reached the server.
      try {
        await Promise.all(
          keys.map((queryKey) =>
            queryClient.invalidateQueries({ queryKey, exact: false }),
          ),
        );
      } finally {
        pendingIds.current.delete(messageId);
        setPendingLikes((prev) => {
          const next = { ...prev };
          delete next[messageId];
          return next;
        });
      }
    }
  };

  return {
    replyTo,
    setReplyTo: (message: Message) => setReplyTo({ ...message }),
    clearReply,
    isMessageLiked,
    getMessageLikeCount,
    toggleLike,
  };
};
