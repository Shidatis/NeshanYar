import { isValidDocument, type SketchDocument } from "../../domain/documents";

import { createSketchSession, type SketchSession } from "./SketchSession";

export type ConfirmDiscardChanges = () => boolean | Promise<boolean>;

export function createSketchWorkspace(initialDocument: SketchDocument) {
  if (!isValidDocument(initialDocument)) {
    throw new Error("Invalid initial document");
  }

  let session = createSketchSession(initialDocument);

  // آخرین نسخه‌ای که ذخیره شده است.
  let savedSnapshot = session.documentStore.getState().getDocument();

  let disposed = false;
  let opening = false;

  const ensureActive = () => {
    if (disposed) {
      throw new Error("Workspace is disposed");
    }
  };

  const getSession = (): SketchSession => {
    ensureActive();
    return session;
  };

  const getDocument = (): SketchDocument => {
    ensureActive();

    return session.documentStore.getState().getDocument();
  };

  /**
   * آیا سند نسبت به نسخه ذخیره‌شده
   * تغییر کرده است؟
   */
  const isDirty = (): boolean => {
    return getDocument() !== savedSnapshot;
  };

  /**
   * ثبت موفقیت ذخیره‌سازی.
   *
   * Snapshot و Session مربوط به آغاز
   * ذخیره‌سازی دریافت می‌شوند.
   * این کار از پاک‌شدن اشتباه Dirty
   * پس از یک Save ناهم‌زمان جلوگیری می‌کند.
   */
  const markSaved = (
    snapshot: SketchDocument,
    sourceSession: SketchSession,
  ): boolean => {
    ensureActive();

    if (sourceSession !== session) {
      return false;
    }

    if (!isValidDocument(snapshot) || snapshot.id !== getDocument().id) {
      return false;
    }

    savedSnapshot = snapshot;
    return true;
  };

  /**
   * فعال‌کردن یک سند جدید.
   *
   * این متد فایل را نمی‌خواند؛
   * سندِ از قبل خوانده‌شده را دریافت می‌کند.
   */
  const openDocument = async (
    nextDocument: SketchDocument,
    confirmDiscard?: ConfirmDiscardChanges,
  ): Promise<boolean> => {
    ensureActive();

    if (opening) {
      return false;
    }

    if (!isValidDocument(nextDocument)) {
      throw new Error("Invalid document");
    }

    opening = true;

    try {
      const previousSession = session;
      const previousDocument = getDocument();

      if (isDirty()) {
        if (!confirmDiscard) {
          return false;
        }

        const confirmed = await confirmDiscard();

        if (!confirmed) {
          return false;
        }
      }

      // اگر هنگام نمایش دیالوگ، سند تغییر کرده
      // باشد، نباید تغییرات جدید از دست بروند.
      if (
        disposed ||
        session !== previousSession ||
        getDocument() !== previousDocument
      ) {
        return false;
      }

      // اول Session جدید ساخته می‌شود.
      // در صورت خطا، Session قبلی حفظ خواهد شد.
      const nextSession = createSketchSession(nextDocument);

      session = nextSession;

      savedSnapshot = nextSession.documentStore.getState().getDocument();

      previousSession.dispose();

      return true;
    } finally {
      opening = false;
    }
  };

  const dispose = () => {
    if (disposed) return;

    disposed = true;
    session.dispose();
  };

  return {
    getSession,
    getDocument,
    isDirty,
    markSaved,
    openDocument,
    dispose,
  };
}

export type SketchWorkspace = ReturnType<typeof createSketchWorkspace>;
