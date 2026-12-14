import type { MessageAttachment } from "../types/chat";

export const MIN_VOICE_SECONDS = 1;
export const MAX_VOICE_SECONDS = 300;

/** ویس = پیوستی که mimeType آن audio/* باشد. */
export const isVoiceAttachment = (a: Pick<MessageAttachment, "mimeType">) =>
  a.mimeType?.toLowerCase().startsWith("audio/") ?? false;

/** تصویر = پیوستی که mimeType آن image/* باشد. */
export const isImageAttachment = (a: Pick<MessageAttachment, "mimeType">) =>
  a.mimeType?.toLowerCase().startsWith("image/") ?? false;

/** متن کوتاه برای پیش‌نمایش پاسخ / aria-label. */
export const attachmentsPreviewLabel = (
  attachments: readonly Pick<MessageAttachment, "mimeType">[],
) => {
  if (attachments.length === 0) return "";
  if (attachments.every(isVoiceAttachment)) return "ویس";
  if (attachments.every(isImageAttachment)) return "تصویر";
  return "پیوست";
};

/** 75 -> "1:15" */
export const formatDuration = (seconds: number) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
};

const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/mp4", // سافاری / iOS
  "audio/ogg;codecs=opus",
];

/** اولین فرمتی که مرورگر برای MediaRecorder پشتیبانی می‌کند. */
export const pickRecorderMimeType = (): string | undefined => {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type));
};

export const extensionForMime = (mime: string) => {
  const base = mime.split(";")[0].toLowerCase();
  if (base.includes("mp4")) return "m4a";
  if (base.includes("ogg")) return "ogg";
  return "webm";
};
