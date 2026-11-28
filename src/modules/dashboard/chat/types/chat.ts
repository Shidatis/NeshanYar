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

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: MessageType;
  text?: string; // برای type = 'text'
  attachment?: Attachment; // برای 'file' و 'voice'
  createdAt: string; // ISO؛ تبدیل به شمسی فقط در لایه نمایش
  status?: "sending" | "sent" | "failed"; // برای ارسال خوشبینانه و خطا
}
export interface Conversation {
  id: string;
  contactName: string;
  lastMessageText: string;
  lastMessageAt: string; // ISO
  isPinned: boolean;
  unreadCount: number; // برای فیلتر «خوانده نشده»
}
export interface ConversationInfoData {
  subject: string;
  customerPhone: string;
  opportunity: { title: string; stage: string };
  files: { id: string; name: string; size: string }[];
}
// types/chat.ts
export type ChatEvent =
  | { type: "message.created"; message: Message }
  | { type: "message.read"; conversationId: string; messageId: string }
  | { type: "typing"; conversationId: string; senderId: string };
