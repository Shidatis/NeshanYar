// Use the same physical keys across layouts. Older keyboards may omit code.
const fallbackCodes: Record<string, string> = {
  ش: "KeyA",
  ذ: "KeyB",
  ز: "KeyC",
  ی: "KeyD",
  ي: "KeyD",
  ث: "KeyE",
  ب: "KeyF",
  ه: "KeyI",
  ن: "KeyK",
  ئ: "KeyM",
  خ: "KeyO",
  ص: "KeyW",
  ل: "KeyG",
  ا: "KeyH",
  م: "KeyL",
  ح: "KeyP",
  ض: "KeyQ",
  ق: "KeyR",
  ف: "KeyT",
  ع: "KeyU",
  ر: "KeyV",
  غ: "KeyY",
  ظ: "KeyZ",
};

export function shortcutCode(event: { code?: string; key: string }): string {
  if (event.code && event.code !== "Unidentified") return event.code;
  if (event.key === " ") return "Space";
  if (/^[a-z]$/i.test(event.key)) return "Key" + event.key.toUpperCase();
  return fallbackCodes[event.key] ?? event.key;
}
