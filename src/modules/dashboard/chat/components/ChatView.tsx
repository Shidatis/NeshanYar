"use client";
import { useEffect, useMemo, useState } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";
import { useUserStore } from "st/store/user";
import type { Conversation, Message } from "../types/chat";
import { useChatSocket } from "../ChatSocketProvider";
import { useChatSocketRoom } from "../hooks/useChatSocketRoom";
import { useLocalMessageActions } from "../hooks/useLocalMessageActions";
import { normalizeAuthorSide } from "../utils/authorSide";
import ChatHeader from "./ChatHeader";
import MessageList from "./message/MessageList";
import MessageInput from "./message/MessageInput";

const normalizeMessages = (messages: Message[] | undefined): Message[] =>
  (messages ?? []).map((message) => ({
    ...message,
    authorSide: normalizeAuthorSide(message.authorSide),
    attachments: message.attachments ?? [],
  }));

export interface ChatViewProps {
  activeId: string;
  onTogglePanel?: () => void;
}

const ChatView = ({ activeId, onTogglePanel }: ChatViewProps) => {
  const currentUserId = useUserStore((state) => state.user?.id);
  const [messageSearch, setMessageSearch] = useState("");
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
    hasToast: false,
    queryOptions: {
      refetchInterval: status === "open" ? 8_000 : 3_000,
    },
  });
  const conversation = conversationData?.data;
  const {
    replyTo,
    setReplyTo,
    clearReply,
    isMessageLiked,
    getMessageLikeCount,
    toggleLike,
  } = useLocalMessageActions({
    mode: "staff",
    invalidateQueries: [
      GetApi.conversationDetail.key(activeId),
      GetApi.conversations.key,
    ],
  });
  const messages = useMemo(
    () => normalizeMessages(conversation?.messages),
    [conversation?.messages],
  );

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

  const isClosed = conversation.status?.toLowerCase() === "ended";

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
        messages={messages}
        search={messageSearch}
        viewerSide="staff"
        viewerId={currentUserId ?? null}
        isMessageLiked={isMessageLiked}
        getMessageLikeCount={getMessageLikeCount}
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
