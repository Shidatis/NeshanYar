import {
  SKETCH_SCHEMA_VERSION,
  toDocumentUnit,
  type SketchDocument,
} from "../../domain/documents";
import {
  SKETCH_STORAGE_FORMAT,
  type SketchDocumentStorage,
} from "./sketchDocumentStorage";
export const SKETCH_STORAGE_KEY = "neshanyar.sketch.document";

export function sketchStorageKey(userId: string, workspaceId?: string | null) {
  return SKETCH_STORAGE_KEY + "." + JSON.stringify([userId, workspaceId ?? null]);
}

const createDefaultDocument = (): SketchDocument => ({
  id: "sketch-document-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "سند جدید",
  page: {
    width: toDocumentUnit(210, "mm"),
    height: toDocumentUnit(297, "mm"),
  },
  displayUnit: "cm",
  items: [],
  customFonts: [],
});

export interface SketchBoot {
  opportunityId: string | null;
  viewport?: import("../viewport/viewport").ViewportState;
  document: SketchDocument;
  storage: SketchDocumentStorage;
  baseline: { savedAt: number; writerId: string; revision: number } | null;
  initiallySaved: boolean;
  /** True when entry replaced the previous design (new/default doc) — ask for page size once. */
  needsPageSetup: boolean;
  writerId: string;
  notice: string | null;
}

/** Client-only (after mount): reads the locally saved document. */
export function loadSketchBoot(
  opportunityId: string | null,
  storage: SketchDocumentStorage,
): SketchBoot {
  const writerId = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const result = storage.load();
  if (
    result.status === "ok" &&
    (result.record.opportunityId ?? null) === opportunityId
  ) {
    const { savedAt, writerId: storedWriter, revision } = result.record;
    return {
      opportunityId,
      viewport: result.record.viewport,
      document: result.record.document,
      storage,
      baseline: { savedAt, writerId: storedWriter, revision },
      initiallySaved: true,
      needsPageSetup: false,
      writerId,
      notice: null,
    };
  }
  const document = createDefaultDocument();
  const baseline = storage.peek();
  let notice: string | null = null;
  let saved = false;
  const savedAt = Math.max(Date.now(), (baseline?.savedAt ?? 0) + 1);
  const revision = (baseline?.revision ?? 0) + 1;
  try {
    // Replace the one active record atomically, even before the first edit.
    storage.save({
      format: SKETCH_STORAGE_FORMAT,
      schemaVersion: document.schemaVersion,
      opportunityId,
      document,
      savedAt,
      revision,
      writerId,
    });
    saved = true;
  } catch (error) {
    notice = error instanceof Error ? error.message : String(error);
  }
  return {
    opportunityId,
    document,
    storage,
    baseline: saved ? { savedAt, revision, writerId } : baseline,
    initiallySaved: saved,
    needsPageSetup: true,
    writerId,
    notice:
      notice ??
      (result.status === "corrupt"
        ? `طرح ذخیره‌شده قابل بازیابی نبود (${result.reason})؛ نسخه خراب جداگانه نگه داشته شد و سند جدید باز شد.`
        : result.status === "unavailable"
          ? `حافظه مرورگر در دسترس نیست؛ طرح ذخیره نمی‌شود. (${result.reason})`
          : null),
  };
}
