import type { Message } from "../types/chat";

export function filterMessagesBySearch(
  messages: Message[],
  search: string,
): Message[] {
  const q = search.trim().toLowerCase();
  if (!q) return messages;
  return messages.filter(
    (m) =>
      m.body.toLowerCase().includes(q) ||
      m.attachments.some((a) => a.originalName.toLowerCase().includes(q)),
  );
}

export function splitForHighlight(
  text: string,
  search: string,
): { text: string; match: boolean }[] {
  const q = search.trim();
  if (!q || !text) return [{ text, match: false }];

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === q.toLowerCase(),
    }));
}
