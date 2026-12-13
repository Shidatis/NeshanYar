"use client";

import MessageInput from "@/modules/dashboard/chat/components/message/MessageInput";
import MessageList from "@/modules/dashboard/chat/components/message/MessageList";
import { useChatSocket } from "@/modules/dashboard/chat/ChatSocketProvider";
import { useAdminLoanChatRealtime } from "@/modules/dashboard/chat/hooks/useChatRealtime";
import { useChatSocketRoom } from "@/modules/dashboard/chat/hooks/useChatSocketRoom";
import { useLocalMessageActions } from "@/modules/dashboard/chat/hooks/useLocalMessageActions";
import type { Message } from "@/modules/dashboard/chat/types/chat";
import { normalizeAuthorSide } from "@/modules/dashboard/chat/utils/authorSide";
import { IconArrowLeft } from "icons";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import Button from "st/components/Button";
import type { UploadedFileAttachment } from "st/components/Form/FileUpload/FileUploadProvider";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { useSmartBack } from "st/hooks/useSmartBack";
import { useUserStore } from "st/store/user";

const draftAttachmentFromParams = (
  params: URLSearchParams,
): UploadedFileAttachment | null => {
  const url = params.get("attUrl")?.trim();
  if (!url) return null;
  const size = Number(params.get("attSize") ?? 0);
  return {
    key: params.get("attKey")?.trim() || url,
    url,
    originalName: params.get("attName")?.trim() || "مدرک",
    mimeType: params.get("attMime")?.trim() || "image/jpeg",
    size: Number.isFinite(size) ? size : 0,
  };
};

type RawAdminMessage = Message & {
  author_side?: string;
  side?: string;
  authorRole?: string;
  author?: {
    id?: string | null;
    fullName?: string;
    side?: string;
    role?: string;
    roleLabel?: string;
  };
};

type AdminLoanChatData = {
  id?: string;
  conversationId?: string;
  status?: string;
  canReply?: boolean;
  canSend?: boolean;
  messages?: RawAdminMessage[];
};

type AdminLoanChatResponse = {
  data: AdminLoanChatData | RawAdminMessage[];
};

type Props = {
  loanId: string;
};

const resolveAuthorSide = (
  message: RawAdminMessage,
  currentUserId?: string,
  currentUserRole?: string,
) => {
  const rawSide =
    message.authorSide ??
    message.author_side ??
    message.author?.side ??
    message.side ??
    message.author?.role ??
    message.authorRole;

  const authorId = message.authorId || message.author?.id || "";
  if (
    currentUserRole === "admin" &&
    currentUserId &&
    authorId &&
    authorId === currentUserId
  ) {
    return "admin" as const;
  }

  return normalizeAuthorSide(rawSide);
};

const normalizeMessages = (
  data: AdminLoanChatResponse["data"] | undefined,
  currentUserId?: string,
  currentUserRole?: string,
): Message[] => {
  const raw = !data ? [] : Array.isArray(data) ? data : (data.messages ?? []);
  return raw.map((message) => {
    const authorId = message.authorId || message.author?.id || "";
    return {
      ...message,
      authorSide: resolveAuthorSide(message, currentUserId, currentUserRole),
      authorName:
        message.authorName ||
        message.author?.fullName ||
        message.authorName ||
        "",
      authorId: authorId || "",
      attachments: message.attachments ?? [],
    };
  });
};

const normalizeChat = (
  data: AdminLoanChatResponse["data"] | undefined,
): AdminLoanChatData => {
  if (!data) return {};
  if (Array.isArray(data)) return { messages: data };
  return data;
};

const resolveRoomId = (
  loanId: string,
  chat: AdminLoanChatData,
  messages: Message[],
) => {
  if (chat.conversationId) return chat.conversationId;
  const fromMessage = messages.find(
    (message) => message.conversationId,
  )?.conversationId;
  if (fromMessage) return fromMessage;
  if (chat.id && chat.id !== loanId) return chat.id;
  return undefined;
};

const AdminConversationChat = ({ loanId }: Props) => {
  const searchParams = useSearchParams();
  const conversationIdFromQuery = searchParams.get("c");
  const draftAttachment = useMemo(
    () => draftAttachmentFromParams(searchParams),
    [searchParams],
  );
  const currentUser = useUserStore((state) => state.user);
  const goBack = useSmartBack(
    loanId ? `/admin/loan-management/${loanId}` : "/admin/loan-management",
  );
  useAdminLoanChatRealtime(loanId);
  const { status } = useChatSocket();
  const {
    replyTo,
    setReplyTo,
    clearReply,
    isMessageLiked,
    getMessageLikeCount,
    toggleLike,
  } = useLocalMessageActions({
    mode: "admin",
    getTargetId: () => loanId,
    invalidateQueries: loanId
      ? [GetApi.adminLoanChats.key(loanId), GetApi.adminLoanDetail.key(loanId)]
      : undefined,
  });

  const { data, isLoading, isError } = useApiQuery<AdminLoanChatResponse>({
    url: loanId ? GetApi.adminLoanChats.url(loanId) : "",
    queryKey: loanId ? GetApi.adminLoanChats.key(loanId) : ["admin-loan-chat"],
    hasToast: false,
    queryOptions: {
      enabled: Boolean(loanId),
      refetchInterval: status === "open" ? 8_000 : 3_000,
    },
  });

  const chat = normalizeChat(data?.data);
  const messages = normalizeMessages(
    data?.data,
    currentUser?.id,
    currentUser?.role,
  );
  const roomId =
    resolveRoomId(loanId, chat, messages) ||
    conversationIdFromQuery ||
    undefined;

  useChatSocketRoom(roomId);

  if (!loanId) {
    return (
      <div className="p-16x gap-16x flex flex-col items-start">
        <p className="body-base text-font-neutral">شناسه پرونده نامعتبر است.</p>
        <Button color="ghost" iconLeft={<IconArrowLeft />} onPress={goBack}>
          بازگشت
        </Button>
      </div>
    );
  }

  if (isLoading) return <LoadingSpinner />;
  if (isError) {
    return (
      <div className="p-16x gap-16x flex flex-col items-start">
        <p className="body-base text-font-neutral">گفتگو پیدا نشد</p>
        <Button
          color="ghost"
          variant="outlined"
          iconLeft={<IconArrowLeft />}
          onPress={goBack}
        >
          بازگشت
        </Button>
      </div>
    );
  }

  const isClosed =
    chat.status?.toLowerCase() === "ended" ||
    chat.canReply === false ||
    chat.canSend === false;

  return (
    <div className="bg-surface-default flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
      <div className="p-12x border-border-subtle flex shrink-0 items-center justify-end border-b ">
        <Button
          color="ghost"
          className="bg-surface-default w-full sm:w-auto"
          iconLeft={<IconArrowLeft />}
          onPress={goBack}
          variant="outlined"
        >
          بازگشت
        </Button>
      </div>
      <MessageList
        messages={messages}
        viewerSide="admin"
        isMessageLiked={isMessageLiked}
        getMessageLikeCount={getMessageLikeCount}
        onReply={setReplyTo}
        onToggleLike={toggleLike}
      />
      <MessageInput
        activeId={loanId}
        disabled={isClosed}
        role="staff"
        sendUrl={SendApi.adminLoanMessages(loanId)}
        invalidateQueries={[
          GetApi.adminLoanChats.key(loanId),
          GetApi.adminLoanDetail.key(loanId),
        ]}
        replyTo={replyTo}
        onClearReply={clearReply}
        initialText={searchParams.get("draft") ?? ""}
        initialAttachments={draftAttachment ? [draftAttachment] : []}
      />
    </div>
  );
};

export default AdminConversationChat;
