/** Pure helpers for Aparat page URLs — no network calls. */

export const parseAparatHash = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("aparat.com")) return null;

    const fromPath = parsed.pathname.match(/\/v\/([^/?#]+)/);
    if (fromPath?.[1]) return fromPath[1];

    const fromEmbed = parsed.pathname.match(/videohash\/([^/?#]+)/);
    if (fromEmbed?.[1]) return fromEmbed[1];

    return null;
  } catch {
    return null;
  }
};

export const isAparatUrl = (url?: string | null) =>
  Boolean(url && parseAparatHash(url));

/** Build embed iframe src from an Aparat watch/embed URL. */
export const aparatEmbedUrlFromPageUrl = (url?: string | null) => {
  const hash = url ? parseAparatHash(url) : null;
  return hash
    ? `https://www.aparat.com/video/video/embed/videohash/${hash}/vt/frame`
    : null;
};

export const formatDurationSeconds = (totalSeconds?: number | null) => {
  if (totalSeconds == null || !Number.isFinite(totalSeconds) || totalSeconds < 0) {
    return "";
  }
  const safe = Math.floor(totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};
