export type AssistantOptions = {
  models: { id: string; label: string; efforts: string[] }[];
  efforts: Record<string, string>;
  defaultModel: string;
  defaultEffort: string;
};

export function preferences(
  options?: AssistantOptions,
  model?: string,
  effort?: string,
) {
  const selected = options?.models.find((item) => item.id === model);
  const current =
    selected ??
    options?.models.find((item) => item.id === options.defaultModel);
  if (!current) return;
  const preferred = selected ? effort : options.defaultEffort;
  const level = current.efforts.includes(preferred)
    ? preferred
    : current.efforts[0];
  if (!level) return;
  return { model: current.id, effort: level };
}
export const maxBytes = 24 * 1024 * 1024;
export type Attachment = { name: string; url: string };
export type Message = {
  id?: string;
  role: "user" | "assistant";
  text: string;
  files: Attachment[];
  model: string;
  createdAt?: string;
};
export type ChatListItem = {
  id: string;
  title: string;
  pinned: boolean;
  model: string;
  effort: string;
  updatedAt: string;
};
export type Chat = ChatListItem & {
  messages: Message[];
};
export type ChatListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: ChatListItem[];
    quota: { used: number; limit: number; remaining: number };
  };
  meta: Record<string, unknown>;
};
export type ChatDetailResponse = {
  data: Chat;
  meta: Record<string, unknown>;
};
export type CreateChatBody = {
  title: string;
  model: string;
  effort: string;
};
export type UpdateChatBody = {
  title?: string;
  pinned?: boolean;
  model?: string;
  effort?: string;
};
export type ChatUpdateResponse = {
  data: ChatListItem;
  meta: Record<string, unknown>;
};
export type SendMessageBody = {
  text: string;
  files: Attachment[];
  model: string;
  effort: string;
};
export type TranscribeResponse = {
  data: {
    text: string;
    quota: { used: number; limit: number; remaining: number };
  };
  meta: Record<string, unknown>;
};
export const chatPageSize = 10;
export function storageKey(user: string, workspace: string | null) {
  return JSON.stringify(["personal-assistant", user, workspace]);
}

export async function readReply(
  response: Response,
  update: (message: Message) => void,
  model: string,
) {
  const reader = response
    .body!.pipeThrough(new TextDecoderStream())
    .getReader();
  let buffer = "",
    complete = false;
  const message: Message = { role: "assistant", model, text: "", files: [] };
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const event = JSON.parse(line.slice(6));
      if (event.type === "response.completed") complete = true;
      else if (
        event.type === "response.output_text.delta" ||
        event.type === "response.refusal.delta"
      )
        message.text += event.delta;
      else if (
        event.type === "response.output_item.done" &&
        event.item.type === "image_generation_call" &&
        event.item.result
      ) {
        message.files = [
          ...message.files,
          {
            name: "image.png",
            url: "data:image/png;base64," + event.item.result,
          },
        ];
      } else continue;
      update({ ...message });
    }
  }
  if (!complete || (!message.text && !message.files.length))
    throw Error("پاسخ کامل دریافت نشد. دوباره تلاش کن.");
}
