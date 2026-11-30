import type { AuthorSide, ChatEvent, Message } from "../types/chat";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const asString = (value: unknown): string | undefined => {
  if (typeof value === "string" && value.length > 0) return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return undefined;
};

const normalizeMessage = (value: unknown): Message | null => {
  if (!isRecord(value)) return null;

  const id = asString(value.id);
  const conversationId =
    asString(value.conversationId) ?? asString(value.conversation_id);
  if (!id || !conversationId) return null;

  const body =
    typeof value.body === "string"
      ? value.body
      : value.body == null
        ? ""
        : String(value.body);

  const authorSide =
    value.authorSide === "staff" || value.authorSide === "customer"
      ? (value.authorSide as AuthorSide)
      : value.author_side === "staff" || value.author_side === "customer"
        ? (value.author_side as AuthorSide)
        : "customer";

  return {
    id,
    conversationId,
    authorSide,
    authorName: asString(value.authorName) ?? asString(value.author_name) ?? "",
    authorId: asString(value.authorId) ?? asString(value.author_id) ?? "",
    body,
    attachments: Array.isArray(value.attachments)
      ? (value.attachments as Message["attachments"])
      : [],
    createdAt:
      asString(value.createdAt) ??
      asString(value.created_at) ??
      new Date().toISOString(),
  };
};

const MESSAGE_CREATED_NAMES = new Set([
  "message.created",
  "message:created",
  "messageCreated",
  "newMessage",
  "new-message",
  "message",
]);

const MESSAGE_READ_NAMES = new Set([
  "message.read",
  "message:read",
  "messageRead",
]);

const TYPING_NAMES = new Set(["typing", "message.typing", "message:typing"]);

const pickMessageCandidate = (payload: unknown): unknown => {
  if (!isRecord(payload)) return payload;
  if ("message" in payload) return payload.message;
  if ("data" in payload) {
    const data = payload.data;
    if (isRecord(data) && "message" in data) return data.message;
    return data;
  }
  return payload;
};

const pickConversationId = (payload: unknown): string | undefined => {
  if (!isRecord(payload)) return undefined;
  return (
    asString(payload.conversationId) ??
    asString(payload.conversation_id) ??
    (isRecord(payload.message)
      ? (asString(payload.message.conversationId) ??
        asString(payload.message.conversation_id))
      : undefined) ??
    (isRecord(payload.data)
      ? (asString(payload.data.conversationId) ??
        asString(payload.data.conversation_id))
      : undefined)
  );
};

/** Map raw socket.io event name + payload into a typed ChatEvent when possible. */
export function parseChatEvent(
  name: string,
  payload: unknown,
): ChatEvent | null {
  if (MESSAGE_CREATED_NAMES.has(name)) {
    const message = normalizeMessage(pickMessageCandidate(payload));
    if (message) return { type: "message.created", message };

    const conversationId = pickConversationId(payload);
    if (conversationId) {
      return { type: "conversation.updated", conversationId };
    }
    return { type: "conversation.updated" };
  }

  if (MESSAGE_READ_NAMES.has(name)) {
    if (!isRecord(payload)) return null;
    const conversationId =
      asString(payload.conversationId) ?? asString(payload.conversation_id);
    const messageId =
      asString(payload.messageId) ?? asString(payload.message_id);
    if (conversationId && messageId) {
      return { type: "message.read", conversationId, messageId };
    }
    if (conversationId) {
      return { type: "conversation.updated", conversationId };
    }
    return null;
  }

  if (TYPING_NAMES.has(name)) {
    if (!isRecord(payload)) return null;
    const conversationId =
      asString(payload.conversationId) ?? asString(payload.conversation_id);
    const senderId =
      asString(payload.senderId) ?? asString(payload.sender_id);
    if (conversationId && senderId) {
      return { type: "typing", conversationId, senderId };
    }
    return null;
  }

  return null;
}
