// types/chat.ts

export type MessageType = "text" | "file" | "voice";

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number; // بایت؛ برای نمایش «۳۸۹ Kb» در UI تبدیل می‌شود
  mimeType: string;
  duration?: number; // ثانیه؛ فقط برای ویس
}
export interface Conversation {
  id: string;
  inviteLink: string;
  displayName: string;
  subject: string;
  customerPhone: string;
  status: "active" | "ended" | "accessRevoked";
  lastMessagePreview: string;
  lastMessageAt: string; // ISO
  isPinned: boolean;
  isUnread: boolean;
  accessRevoked: boolean;
  messages: Message[];
  unreadCount: number;
}
export interface CustomerConversation {
  id: string;
  subject: string;
  staffName: string;
  status: "active" | "ended"; // مقدارهای دیگر را تأیید کنید
  canSend: boolean;
  messages: Message[];
}
export interface ConversationInfoData {
  subject: string;
  customerPhone: string;
  related: { title: string; stage: string };
  chatId: string;
}
// types/chat.ts
export type ChatEvent =
  | { type: "message.created"; message: Message }
  | { type: "message.read"; conversationId: string; messageId: string }
  | { type: "typing"; conversationId: string; senderId: string }
  /** Fallback when payload shape is partial but UI should refresh */
  | { type: "conversation.updated"; conversationId?: string };
export type AuthorSide = "staff" | "customer" | "admin";

export interface MessageAttachment {
  id: string;
  key: string;
  url: string;
  originalName: string;
  mimeType: string;
  size: number; // بایت
  createdAt: string;
  duration?: number; // ثانیه؛ فقط برای ویس (اگر بک‌اند برگرداند)
}

export interface Message {
  id: string;
  conversationId: string;
  authorSide: AuthorSide;
  authorName: string;
  authorId: string;
  body: string;
  replyToMessageId?: string | null;
  replyTo?: {
    id: string;
    authorName: string;
    authorSide: AuthorSide;
    bodyPreview: string;
  } | null;
  attachments: MessageAttachment[];
  isRead?: boolean;
  likeCount?: number;
  likedByMe?: boolean;
  likedByStaff?: boolean;
  likedByCustomer?: boolean;
  createdAt: string;
}
