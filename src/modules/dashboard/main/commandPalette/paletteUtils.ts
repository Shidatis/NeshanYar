export type PaletteItemKind =
  | "page"
  | "action"
  | "customer"
  | "opportunity"
  | "followUp"
  | "viewAll";

/** Kinds that may be stored as recents ("viewAll" never is). */
const RECENT_KINDS: readonly PaletteItemKind[] = [
  "page",
  "action",
  "customer",
  "opportunity",
  "followUp",
];

export type PaletteRecentItem = {
  id: string;
  kind: PaletteItemKind;
  label: string;
  description?: string;
  href: string;
};

const RECENT_STORAGE_KEY = "command-palette-recent";
const RECENT_LIMIT = 6;

/** Arabic ي/ك → Persian ی/ک, ZWNJ → space, lower-cased and trimmed. */
export const normalizeSearch = (value: string) =>
  value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u200c\s]+/g, " ")
    .trim()
    .toLowerCase();

export const matchesSearch = (
  term: string,
  ...values: (string | null | undefined)[]
) => !term || values.some((value) => value && normalizeSearch(value).includes(term));

const storageKey = (scope: string) => `${RECENT_STORAGE_KEY}:${scope}`;

/** App-internal path only: "/x", never protocol-relative "//x" or "/\x". */
export const isInternalHref = (href: string) =>
  href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/\\");

/** Runtime check that an href resolves to this origin over http(s). */
export function isSameOriginHref(href: string) {
  try {
    const url = new URL(href, window.location.origin);
    return (
      url.origin === window.location.origin &&
      (url.protocol === "http:" || url.protocol === "https:")
    );
  } catch {
    return false;
  }
}

const isRecentItem = (value: unknown): value is PaletteRecentItem => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<Record<keyof PaletteRecentItem, unknown>>;
  return (
    typeof item.id === "string" &&
    typeof item.label === "string" &&
    typeof item.href === "string" &&
    isInternalHref(item.href) &&
    RECENT_KINDS.includes(item.kind as PaletteItemKind) &&
    (item.description === undefined || typeof item.description === "string")
  );
};

export function readRecentItems(scope: string): PaletteRecentItem[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(storageKey(scope)) ?? "[]",
    );
    return Array.isArray(parsed)
      ? parsed.filter(isRecentItem).slice(0, RECENT_LIMIT)
      : [];
  } catch {
    return [];
  }
}

const writeRecentItems = (scope: string, items: PaletteRecentItem[]) => {
  try {
    if (items.length) {
      localStorage.setItem(storageKey(scope), JSON.stringify(items));
    } else {
      localStorage.removeItem(storageKey(scope));
    }
  } catch {
    // Storage blocked or full: recents are a nicety, ignore.
  }
};

export function saveRecentItem(scope: string, item: PaletteRecentItem) {
  if (!isRecentItem(item)) return;
  const next = [
    item,
    ...readRecentItems(scope).filter((recent) => recent.href !== item.href),
  ].slice(0, RECENT_LIMIT);
  writeRecentItems(scope, next);
}

/** Removes one recent (matched by href) and returns the remaining list. */
export function removeRecent(scope: string, href: string): PaletteRecentItem[] {
  const next = readRecentItems(scope).filter((recent) => recent.href !== href);
  writeRecentItems(scope, next);
  return next;
}

export function clearRecents(scope: string) {
  writeRecentItems(scope, []);
}

/** Removes recents of every user/workspace (e.g. on logout). */
export function clearAllRecents() {
  try {
    const prefix = `${RECENT_STORAGE_KEY}:`;
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
