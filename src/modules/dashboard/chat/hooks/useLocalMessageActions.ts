"use client";

import { useState } from "react";
import type { Message } from "../types/chat";

export const useLocalMessageActions = () => {
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, true>>({});

  const clearReply = () => setReplyTo(null);

  const toggleLike = (messageId: string) => {
    setLikedIds((prev) => {
      if (prev[messageId]) {
        const next = { ...prev };
        delete next[messageId];
        return next;
      }
      return { ...prev, [messageId]: true };
    });
  };

  return {
    replyTo,
    setReplyTo,
    clearReply,
    likedIds,
    toggleLike,
  };
};
