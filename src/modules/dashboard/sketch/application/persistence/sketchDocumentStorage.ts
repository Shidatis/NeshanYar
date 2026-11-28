import { MIN_ZOOM, MAX_ZOOM, type ViewportState } from "../viewport/viewport";
import {
  isValidDocument,
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

/**
 * Local (browser) persistence for the Sketch document.
 *
 * The project has no server endpoint for Sketch documents, so this adapter
 * stores the document in the browser only. The domain does not depend on it:
 * the session/stores never import storage; the page wires an adapter in.
 */

export const SKETCH_STORAGE_FORMAT = 1 as const;

export interface StoredSketchRecord {
  format: typeof SKETCH_STORAGE_FORMAT;
  schemaVersion: number;
  revision: number;
  savedAt: number;
  writerId: string;
  document: SketchDocument;
  /** Missing in legacy records: independent design. */
  opportunityId?: string | null;
  viewport?: ViewportState;
}

export type SketchLoadResult =
  | { status: "empty" }
  | { status: "ok"; record: StoredSketchRecord }
  | { status: "corrupt"; reason: string }
  | { status: "unavailable"; reason: string };

export interface SketchDocumentStorage {
  load(): SketchLoadResult;
  /** Metadata of the stored record (for the multi-tab conflict guard). */
  peek(): Pick<StoredSketchRecord, "savedAt" | "writerId" | "revision"> | null;
  save(record: StoredSketchRecord): void;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const ITEM_TYPES = new Set([
  "rectangle",
  "ellipse",
  "polygon",
  "star",
  "path",
  "text",
  "group",
  "svg",
]);

function isValidStoredItems(document: SketchDocument): boolean {
  return document.items.every((item) => {
    if (!item || typeof item !== "object" || !ITEM_TYPES.has(item.type)) {
      return false;
    }
    if (typeof item.visible !== "boolean") return false;
    const t = item.transform as unknown as Record<string, unknown> | undefined;
    return (
      !!t &&
      ["a", "b", "c", "d", "e", "f"].every(
        (key) => typeof t[key] === "number" && Number.isFinite(t[key]),
      )
    );
  });
}

export function parseStoredSketchRecord(raw: string): StoredSketchRecord {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("داده ذخیره‌شده قابل خواندن نیست.");
  }
  const record = value as Partial<StoredSketchRecord> | null;
  if (!record || typeof record !== "object") {
    throw new Error("ساختار داده ذخیره‌شده معتبر نیست.");
  }
  if (record.format !== SKETCH_STORAGE_FORMAT) {
    throw new Error("قالب داده ذخیره‌شده پشتیبانی نمی‌شود.");
  }
  if (record.schemaVersion !== SKETCH_SCHEMA_VERSION) {
    throw new Error("نسخه طرح ذخیره‌شده با این نسخه سازگار نیست.");
  }
  if (
    record.opportunityId !== undefined &&
    record.opportunityId !== null &&
    (typeof record.opportunityId !== "string" || !record.opportunityId.trim())
  ) {
    throw new Error("شناسه زمینه طرح معتبر نیست.");
  }
  const v = record.viewport;
  const viewport =
    v && [v.zoom, v.offsetX, v.offsetY].every(Number.isFinite) && v.zoom > 0
      ? { ...v, zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.zoom)) }
      : undefined;
  const document = record.document;
  if (
    !document ||
    typeof document !== "object" ||
    !isValidDocument(document) ||
    !isValidStoredItems(document)
  ) {
    throw new Error("طرح ذخیره‌شده خراب است.");
  }
  return {
    format: SKETCH_STORAGE_FORMAT,
    schemaVersion: record.schemaVersion,
    revision: Number.isFinite(record.revision) ? Number(record.revision) : 0,
    savedAt: Number.isFinite(record.savedAt) ? Number(record.savedAt) : 0,
    writerId: typeof record.writerId === "string" ? record.writerId : "",
    document,
    opportunityId: record.opportunityId ?? null,
    ...(viewport ? { viewport } : {}),
  };
}

export function createLocalSketchStorage(
  store: KeyValueStore | null,
  key = "neshanyar.sketch.document",
): SketchDocumentStorage {
  const corruptKey = `${key}.corrupt`;
  return {
    load() {
      if (!store) {
        return { status: "unavailable", reason: "حافظه مرورگر در دسترس نیست." };
      }
      let raw: string | null;
      try {
        raw = store.getItem(key);
      } catch (error) {
        return {
          status: "unavailable",
          reason: error instanceof Error ? error.message : String(error),
        };
      }
      if (raw === null) return { status: "empty" };
      try {
        return { status: "ok", record: parseStoredSketchRecord(raw) };
      } catch (error) {
        // Keep the unreadable data aside instead of silently destroying it.
        try {
          store.setItem(corruptKey, raw);
        } catch {
          // ignore: the original key is left untouched either way
        }
        return {
          status: "corrupt",
          reason: error instanceof Error ? error.message : String(error),
        };
      }
    },
    peek() {
      if (!store) return null;
      try {
        const raw = store.getItem(key);
        if (raw === null) return null;
        const value = JSON.parse(raw) as Partial<StoredSketchRecord>;
        return {
          savedAt: Number(value.savedAt) || 0,
          writerId: String(value.writerId ?? ""),
          revision: Number(value.revision) || 0,
        };
      } catch {
        return null;
      }
    },
    save(record) {
      if (!store) throw new Error("حافظه مرورگر در دسترس نیست.");
      store.setItem(key, JSON.stringify(record));
    },
  };
}

export function getBrowserKeyValueStore(): KeyValueStore | null {
  try {
    return typeof window !== "undefined" && window.localStorage
      ? window.localStorage
      : null;
  } catch {
    return null;
  }
}
