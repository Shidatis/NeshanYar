"use client";
import LoadingSpinner from "st/components/LoadingSpinner";
import { useApiQuery } from "st/hooks/useApi";
import MessageList from "src/modules/dashboard/chat/components/message/MessageList";
import MessageInput from "src/modules/dashboard/chat/components/message/MessageInput";
import { GetApi } from "st/constants/api";
import { CustomerConversation } from "@/modules/dashboard/chat/types/chat";
import { useChatSocket } from "@/modules/dashboard/chat/ChatSocketProvider";
import { useCustomerChatRealtime } from "@/modules/dashboard/chat/hooks/useChatRealtime";
import { useChatSocketRoom } from "@/modules/dashboard/chat/hooks/useChatSocketRoom";
import { useLocalMessageActions } from "@/modules/dashboard/chat/hooks/useLocalMessageActions";

const CustomerChat = ({ token }: { token: string }) => {
  useCustomerChatRealtime(token);
  const { status } = useChatSocket();
  const {
    replyTo,
    setReplyTo,
    clearReply,
    isMessageLiked,
    getMessageLikeCount,
    toggleLike,
  } = useLocalMessageActions({
    getTargetId: () => token,
    mode: "customer",
    invalidateQueries: [GetApi.publicConversations.key(token)],
  });

  const { data, isLoading, isError } = useApiQuery<{
    data: CustomerConversation;
  }>({
    url: GetApi.publicConversations.url(token),
    queryKey: GetApi.publicConversations.key(token),
    hasToast: false,
    queryOptions: {
      refetchInterval: status === "open" ? 8_000 : 3_000,
    },
  });
  const conversation = data?.data;
  useChatSocketRoom(conversation?.id);

  if (isLoading) return <LoadingSpinner />;
  if (isError || !conversation)
    return (
      <div className="body-base p-16x text-font-error flex items-center justify-center ">
        این لینک معتبر نیست یا منقضی شده است.
      </div>
    );

  const isClosed = conversation.status === "ended" || !conversation.canSend;

  return (
    <main className="bg-surface-default flex h-[calc(100dvh-4.5rem)] min-h-112 min-w-0 flex-col overflow-hidden">
      <MessageList
        messages={conversation.messages}
        viewerSide="customer"
        isMessageLiked={isMessageLiked}
        getMessageLikeCount={getMessageLikeCount}
        onReply={setReplyTo}
        onToggleLike={toggleLike}
      />
      <MessageInput
        role="customer"
        activeId={token}
        disabled={isClosed}
        replyTo={replyTo}
        onClearReply={clearReply}
      />
    </main>
  );
};

export default CustomerChat;
