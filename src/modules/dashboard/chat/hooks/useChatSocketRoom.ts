"use client";

import { useEffect, useRef } from "react";
import { useChatSocket } from "../ChatSocketProvider";

/**
 * Join/leave the conversation room used by `/customer-chat`.
 * Backend rooms are typically keyed by conversationId; without join,
 * the client stays connected but receives no message events.
 */
export function useChatSocketRoom(conversationId: string | null | undefined) {
  const { status, emit } = useChatSocket();
  const previousIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (status !== "open") return;

    const previousId = previousIdRef.current;
    if (previousId && previousId !== conversationId) {
      emit("leave", { conversationId: previousId });
      emit("conversation:leave", { conversationId: previousId });
    }

    if (conversationId) {
      emit("join", { conversationId });
      emit("conversation:join", { conversationId });
      previousIdRef.current = conversationId;
      return;
    }

    previousIdRef.current = null;
  }, [conversationId, status, emit]);

  useEffect(() => {
    return () => {
      const previousId = previousIdRef.current;
      if (!previousId) return;
      emit("leave", { conversationId: previousId });
      emit("conversation:leave", { conversationId: previousId });
      previousIdRef.current = null;
    };
  }, [emit]);
}
