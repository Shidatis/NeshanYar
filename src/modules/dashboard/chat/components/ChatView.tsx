"use client";
import { useEffect, useState } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";
import type { Conversation } from "../types/chat";
import { useChatSocket } from "../ChatSocketProvider";
import { useChatSocketRoom } from "../hooks/useChatSocketRoom";
import { useLocalMessageActions } from "../hooks/useLocalMessageActions";
import ChatHeader from "./ChatHeader";
import MessageList from "./message/MessageList";
import MessageInput from "./message/MessageInput";

export interface ChatViewProps {
  activeId: string;
  onTogglePanel?: () => void;
}

const ChatView = ({ activeId, onTogglePanel }: ChatViewProps) => {
  const [messageSearch, setMessageSearch] = useState("");
  const { replyTo, setReplyTo, clearReply, likedIds, toggleLike } =
    useLocalMessageActions();
  const { status } = useChatSocket();
  useChatSocketRoom(activeId);

  const {
    data: conversationData,
    isLoading,
    isError,
  } = useApiQuery<{
    data: Conversation;
  }>({
    url: GetApi.conversationDetail.url(activeId),
    queryKey: GetApi.conversationDetail.key(activeId),
    queryOptions: {
      // Safety net when socket is down or server does not push events.
      refetchInterval: status === "open" ? 8_000 : 3_000,
    },
  });
  const conversation = conversationData?.data;

  useEffect(() => {
    setTimeout(() => {
      setMessageSearch("");
      clearReply();
    }, 0);
  }, [activeId]);

  if (isLoading) {
    return (
      <section className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center">
        <LoadingSpinner />
      </section>
    );
  }
  if (isError || !conversation) {
    return (
      <section className="flex h-full min-h-0 min-w-0 flex-1 items-center justify-center">
        <p className="body-base text-font-neutral">گفتگو پیدا نشد</p>
      </section>
    );
  }

  const isClosed =
    conversation.status === "ended" || conversation.accessRevoked;

  return (
    <section className="bg-surface-default flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <ChatHeader
        contactName={conversation.displayName}
        inviteLink={
          conversation.accessRevoked ? undefined : conversation.inviteLink
        }
        messageSearch={messageSearch}
        onMessageSearchChange={(value) => setMessageSearch(value ?? "")}
        onTogglePanel={onTogglePanel}
      />
      <MessageList
        messages={conversation.messages}
        search={messageSearch}
        viewerSide="staff"
        likedIds={likedIds}
        onReply={setReplyTo}
        onToggleLike={toggleLike}
      />
      <MessageInput
        activeId={activeId}
        disabled={isClosed}
        replyTo={replyTo}
        onClearReply={clearReply}
      />
    </section>
  );
};

export default ChatView;
