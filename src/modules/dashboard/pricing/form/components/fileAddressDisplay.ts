// استخراج نام فایل و لینک امن از fileAddress ذخیره‌شده (بدون دانلود)
export type FileAddressDisplay = {
  // فقط برای http/https؛ در غیر این صورت null
  url: string | null;
  fileName: string;
};

export const getFileAddressDisplay = (
  value: unknown,
): FileAddressDisplay | null => {
  if (typeof value !== "string") return null;

  const raw = value.trim();
  if (!raw) return null;

  let parsed: URL | null = null;
  try {
    parsed = new URL(raw);
  } catch {
    parsed = null;
  }

  const url =
    parsed && (parsed.protocol === "http:" || parsed.protocol === "https:")
      ? parsed.href
      : null;

  const path = parsed ? parsed.pathname : raw.split(/[?#]/)[0];
  const lastSegment = path.split("/").filter(Boolean).pop() ?? "";

  let fileName = lastSegment;
  try {
    fileName = decodeURIComponent(lastSegment);
  } catch {
    fileName = lastSegment;
  }

  return { url, fileName: fileName || raw };
};