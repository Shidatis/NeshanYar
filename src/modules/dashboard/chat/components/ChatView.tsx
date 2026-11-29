"use client";

import { SendMessagePayload } from "../../tickets/ticket.types";
import { Conversation, ConversationInfoData, Message } from "../types/chat";
import ChatHeader from "./ChatHeader";

export interface ChatViewProps {
  conversation?: Conversation;
  messages?: Message[];
  viewerId?: string;
  infoData?: ConversationInfoData;
  onTogglePanel?: () => void;
  onSend?: (payload: SendMessagePayload) => void;
}
const ChatView = ({
  conversation,
  messages,
  viewerId,
  infoData,
  onTogglePanel,
  onSend,
}: ChatViewProps) => {
  const info: ConversationInfoData = {
    subject: "فرصت فروش مرتبط به خرید تابلو",
    customerPhone: "۰۹۱۱۲۳۴۵۶۷۸",
    opportunity: { title: "تابلوسردر آریا", stage: "ارزیابی و جذب" },
    files: [{ id: "1", name: "Designfile.svg", size: "۳۸۹ Kb" }],
  };
  const convers = {
    contactName: "محمد حسین حسینی",
    id: "1",
    lastMessage: "سلام چطوری؟",
    lastMessageAt: new Date(),
    unreadCount: 0,
    isPinned: false,
    isRead: true,
    isStarred: false,
    isUnread: false,
  };
  const onTog = () => {};
  return (
    <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
      <ChatHeader
        contactName={convers.contactName}
        infoData={info}
        onTogglePanel={onTog}
      />
      {/* <MessageList messages={messages} viewerId={viewerId} /> */}
      {/* <MessageInput onSend={onSend} /> */}
    </section>
  );
};

export default ChatView;
