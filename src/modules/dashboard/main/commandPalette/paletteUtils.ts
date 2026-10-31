export type PaletteItemKind =
  | "page"
  | "action"
  | "customer"
  | "opportunity"
  | "followUp"
  | "viewAll";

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

const isRecentItem = (value: unknown): value is PaletteRecentItem =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as PaletteRecentItem).href === "string" &&
  typeof (value as PaletteRecentItem).label === "string";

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
