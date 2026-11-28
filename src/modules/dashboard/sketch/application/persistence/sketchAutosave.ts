import type { ViewportState } from "../viewport/viewport";
import type { StoreApi } from "zustand/vanilla";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import {
  SKETCH_STORAGE_FORMAT,
  type SketchDocumentStorage,
} from "./sketchDocumentStorage";

export type SketchSaveState = "unsaved" | "saving" | "saved" | "error";

export interface SketchSaveStatus {
  state: SketchSaveState;
  savedAt: number | null;
  message: string | null;
}

export interface SketchAutosaveOptions {
  delayMs?: number;
  opportunityId?: string | null;
  isCurrent?: () => boolean;
  viewportStore?: {
    getState(): Readonly<ViewportState>;
    subscribe(listener: () => void): () => void;
  };
  writerId?: string;
  /** Record baseline from load (conflict guard against other tabs). */
  baseline?: { savedAt: number; writerId: string; revision: number } | null;
  /** True when the initial document is exactly the stored one. */
  initiallySaved?: boolean;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

/**
 * Debounced autosave of the History present document.
 * - never creates History entries (read-only subscription);
 * - "saved" only after a real successful write of the still-current document;
 * - one write at a time (synchronous storage), no stale overwrite: a newer
 *   record written by another tab blocks the save with an error.
 */
export function createSketchAutosave(
  documentStore: StoreApi<SketchDocumentStore>,
  storage: SketchDocumentStorage,
  options: SketchAutosaveOptions = {},
) {
  const delayMs = options.delayMs ?? 800;
  const now = options.now ?? (() => Date.now());
  const setTimer =
    options.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer =
    options.clearTimer ??
    ((handle: unknown) =>
      clearTimeout(handle as ReturnType<typeof setTimeout>));
  const writerId =
    options.writerId ??
    `w-${now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  let baseline = options.baseline ?? null;
  const initialDocument = documentStore.getState().getDocument();
  let savedDocument: SketchDocument | null = options.initiallySaved
    ? initialDocument
    : null;
  /** The untouched new document needs no write (nothing to lose). */
  let savedViewport = options.viewportStore?.getState();
  const isUnchanged = (document: SketchDocument) =>
    document === (savedDocument ?? initialDocument) &&
    options.viewportStore?.getState() === savedViewport;
  let status: SketchSaveStatus = {
    state: options.initiallySaved ? "saved" : "unsaved",
    savedAt: options.initiallySaved ? (baseline?.savedAt ?? null) : null,
    message: null,
  };
  let timer: unknown = null;
  let blocked = false;
  let disposed = false;
  const listeners = new Set<() => void>();

  const setStatus = (next: SketchSaveStatus) => {
    status = next;
    listeners.forEach((listener) => listener());
  };

  const fail = (message: string) =>
    setStatus({ state: "error", savedAt: status.savedAt, message });

  const saveNow = (): boolean => {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
    if (disposed || blocked || options.isCurrent?.() === false) return false;
    const document = documentStore.getState().getDocument();
    if (isUnchanged(document)) {
      if (
        savedDocument !== null &&
        status.state !== "saved" &&
        status.state !== "error"
      ) {
        setStatus({ state: "saved", savedAt: status.savedAt, message: null });
      }
      return true;
    }
    const stored = storage.peek();
    if (
      stored &&
      stored.writerId !== writerId &&
      (!baseline ||
        stored.writerId !== baseline.writerId ||
        stored.savedAt > baseline.savedAt)
    ) {
      blocked = true;
      fail(
        "نسخه جدیدتری از این طرح در زبانه دیگری ذخیره شده است؛ برای جلوگیری از بازنویسی، ذخیره متوقف شد.",
      );
      return false;
    }
    const viewport = options.viewportStore?.getState();
    setStatus({ state: "saving", savedAt: status.savedAt, message: null });
    const savedAt = Math.max(now(), (baseline?.savedAt ?? 0) + 1);
    const revision = (baseline?.revision ?? 0) + 1;
    try {
      storage.save({
        format: SKETCH_STORAGE_FORMAT,
        schemaVersion: document.schemaVersion,
        revision,
        savedAt,
        writerId,
        document,
        opportunityId: options.opportunityId ?? null,
        ...(viewport ? { viewport: { ...viewport } } : {}),
      });
    } catch (error) {
      const quota =
        error instanceof Error &&
        /quota/i.test(`${error.name} ${error.message}`);
      fail(
        quota
          ? "فضای ذخیره‌سازی مرورگر پر است؛ طرح ذخیره نشد."
          : `ذخیره طرح ناموفق بود: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
    baseline = { savedAt, writerId, revision };
    savedDocument = document;
    savedViewport = viewport;
    const current = documentStore.getState().getDocument();
    if (current === document) {
      setStatus({ state: "saved", savedAt, message: null });
    } else {
      setStatus({ state: "unsaved", savedAt, message: null });
      schedule();
    }
    return true;
  };

  const schedule = () => {
    if (disposed || blocked) return;
    if (timer !== null) clearTimer(timer);
    timer = setTimer(() => {
      timer = null;
      saveNow();
    }, delayMs);
  };

  const unsubscribe = documentStore.subscribe((state, previous) => {
    if (state.history.present === previous.history.present) return;
    if (blocked) return;
    if (isUnchanged(state.history.present)) {
      // e.g. Undo back to the saved/initial document: nothing to write.
      if (timer !== null) {
        clearTimer(timer);
        timer = null;
      }
      const state0 = savedDocument !== null ? "saved" : "unsaved";
      if (status.state !== state0 && status.state !== "error") {
        setStatus({ state: state0, savedAt: status.savedAt, message: null });
      }
      return;
    }
    if (status.state !== "unsaved" || status.message) {
      setStatus({ state: "unsaved", savedAt: status.savedAt, message: null });
    }
    schedule();
  });

  const unsubscribeViewport = options.viewportStore?.subscribe(() => {
    if (disposed || blocked || options.isCurrent?.() === false) return;
    setStatus({ state: "unsaved", savedAt: status.savedAt, message: null });
    schedule();
  });

  /** Another tab wrote the same key (window "storage" event). */
  const notifyExternalWrite = () => {
    const stored = storage.peek();
    if (stored && stored.writerId !== writerId) {
      blocked = true;
      if (timer !== null) {
        clearTimer(timer);
        timer = null;
      }
      fail(
        "این طرح در زبانه دیگری تغییر کرد؛ ذخیره خودکار در این زبانه متوقف شد.",
      );
    }
  };

  return {
    getStatus: () => status,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    saveNow,
    hasPendingChanges: () =>
      !isUnchanged(documentStore.getState().getDocument()),
    notifyExternalWrite,
    dispose: () => {
      disposed = true;
      if (timer !== null) clearTimer(timer);
      timer = null;
      unsubscribe();
      unsubscribeViewport?.();
      listeners.clear();
    },
  };
}

export type SketchAutosave = ReturnType<typeof createSketchAutosave>;
