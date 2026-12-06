import { describe, expect, it } from "vitest";
import { parseChatEvent } from "./parseChatEvent";

const message = {
  id: "reply",
  conversationId: "conversation",
  authorSide: "staff",
  body: "A reply",
  replyToMessageId: "original",
};

describe("chat reply socket payloads", () => {
  it("preserves replyToMessageId in a wrapped socket message", () => {
    const event = parseChatEvent("message.created", { data: { message } });
    expect(event).toMatchObject({
      type: "message.created",
      message: { replyToMessageId: "original", attachments: [] },
    });
  });

  it("preserves the API reply summary without requiring the original message", () => {
    const replyTo = {
      id: "d7a3c5e8-294a-47f7-83f5-678932b677d8",
      authorName: "Customer",
      authorSide: "customer",
      bodyPreview: "Reply preview 😁",
    };
    const event = parseChatEvent("message", {
      ...message,
      replyToMessageId: undefined,
      replyTo,
    });
    expect(event?.type).toBe("message.created");
    if (event?.type !== "message.created") throw new Error("Expected message");
    expect(event.message.replyTo).toEqual(replyTo);
  });

  it("keeps ordinary messages without a reply", () => {
    const event = parseChatEvent("message.created", {
      ...message,
      replyToMessageId: null,
    });
    expect(event).toMatchObject({
      message: { replyToMessageId: null, replyTo: null },
    });
  });
});
