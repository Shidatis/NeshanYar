"use client";

import { useEffect, useRef, useCallback } from "react";
import SketchHeader from "./SketchHeader";
import SketchToolbar from "@/modules/dashboard/sketch/SketchToolbar";
import SketchWorkspace, {
  type SketchWorkspaceHandle,
} from "@/modules/dashboard/sketch/workspace/SketchWorkspace";
import {
  createTransformPreviewStore,
  TransformPreviewContext,
} from "./workspace/transformPreview";
import { useState } from "react";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  toDocumentUnit,
} from "@/modules/dashboard/sketch/domain/documents";
import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Button from "st/components/Button";
import Modal from "st/components/Modal/Modal";
import {
  createLocalSketchStorage,
  getBrowserKeyValueStore,
  type SketchDocumentStorage,
} from "@/modules/dashboard/sketch/application/persistence/sketchDocumentStorage";
import {
  createSketchAutosave,
  type SketchSaveStatus,
} from "@/modules/dashboard/sketch/application/persistence/sketchAutosave";
import { useSalesOpportunityDetail } from "@/modules/dashboard/opportunity/useSalesOpportunities";

const SKETCH_STORAGE_KEY = "neshanyar.sketch.document";

const createDefaultDocument = (): SketchDocument => ({
  id: "sketch-document-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "سند جدید",
  page: {
    width: toDocumentUnit(210, "mm"),
    height: toDocumentUnit(297, "mm"),
  },
  displayUnit: "mm",
  items: [],
  customFonts: [],
});

interface SketchBoot {
  document: SketchDocument;
  storage: SketchDocumentStorage;
  baseline: { savedAt: number; writerId: string; revision: number } | null;
  initiallySaved: boolean;
  writerId: string;
  notice: string | null;
}

/** Client-only (after mount): reads the locally saved document. */
function loadSketchBoot(): SketchBoot {
  const storage = createLocalSketchStorage(
    getBrowserKeyValueStore(),
    SKETCH_STORAGE_KEY,
  );
  const writerId = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const result = storage.load();
  if (result.status === "ok") {
    const { savedAt, writerId: storedWriter, revision } = result.record;
    return {
      document: result.record.document,
      storage,
      baseline: { savedAt, writerId: storedWriter, revision },
      initiallySaved: true,
      writerId,
      notice: null,
    };
  }
  return {
    document: createDefaultDocument(),
    storage,
    baseline: result.status === "corrupt" ? storage.peek() : null,
    initiallySaved: false,
    writerId,
    notice:
      result.status === "corrupt"
        ? `طرح ذخیره‌شده قابل بازیابی نبود (${result.reason})؛ نسخه خراب جداگانه نگه داشته شد و سند جدید باز شد.`
        : result.status === "unavailable"
          ? `حافظه مرورگر در دسترس نیست؛ طرح ذخیره نمی‌شود. (${result.reason})`
          : null,
  };
}

const SketchPage = () => {
  const [boot, setBoot] = useState<SketchBoot | null>(null);
  useEffect(() => {
    // Storage is read only on the client after hydration.
    const next = loadSketchBoot();
    queueMicrotask(() => setBoot(next));
  }, []);
  if (!boot) {
    return (
      <div className="body-base text-font-neutral flex h-full w-full items-center justify-center">
        در حال بارگذاری طرح…
      </div>
    );
  }
  return <SketchEditor boot={boot} />;
};

const SketchEditor = ({ boot }: { boot: SketchBoot }) => {
  const searchParams = useSearchParams();
  const opportunityId =
    searchParams.get("source") === "opportunity"
      ? searchParams.get("id")
      : null;
  const { detail: opportunity } = useSalesOpportunityDetail(
    opportunityId ?? undefined,
  );
  const [session] = useState(() => createSketchSession(boot.document));
  const [saveStatus, setSaveStatus] = useState<SketchSaveStatus>(() => ({
    state: boot.notice ? "error" : boot.initiallySaved ? "saved" : "unsaved",
    savedAt: boot.baseline?.savedAt ?? null,
    message: boot.notice,
  }));
  useEffect(() => {
    const autosave = createSketchAutosave(session.documentStore, boot.storage, {
      baseline: boot.baseline,
      initiallySaved: boot.initiallySaved,
      writerId: boot.writerId,
    });
    const sync = () => setSaveStatus(autosave.getStatus());
    const unsubscribe = autosave.subscribe(sync);
    // StrictMode/remount: show the status of the live controller, except
    // the load notice, which stays until the next real change.
    if (!boot.notice) queueMicrotask(sync);
    const flush = () => {
      if (autosave.hasPendingChanges()) autosave.saveNow();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === SKETCH_STORAGE_KEY) autosave.notifyExternalWrite();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("storage", onStorage);
      flush();
      unsubscribe();
      autosave.dispose();
    };
  }, [session, boot]);
  const documentName = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().name,
    () => boot.document.name,
  );
  const lastOperation = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().lastOperation,
    () => null,
  );
  const handleRename = useCallback(
    (name: string) =>
      session.documentStore.getState().setDocumentProperties({ name }),
    [session],
  );

  const [previewStore] = useState(createTransformPreviewStore);
  const workspaceRef = useRef<SketchWorkspaceHandle>(null);
  const exportInProgressRef = useRef(false);
  const [clearOpen, setClearOpen] = useState(false);
  const canClearPage = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().items.length > 0,
    () => false,
  );
  const openClearDialog = useCallback(() => setClearOpen(true), []);
  const confirmClearPage = () => {
    workspaceRef.current?.clearPage();
    setClearOpen(false);
  };
  const canUndo = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().history.past.length > 0,
    () => false,
  );

  const canRedo = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().history.future.length > 0,
    () => false,
  );

  const handleUndo = useCallback(() => {
    session.documentStore.getState().undo();
  }, [session]);

  const handleRedo = useCallback(() => {
    session.documentStore.getState().redo();
  }, [session]);

  const sessionDisposeTimer = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  useEffect(() => {
    // StrictMode replays setup after cleanup with the same session.
    // Keep disposal deferred until the session really leaves the page.
    if (sessionDisposeTimer.current !== null) {
      clearTimeout(sessionDisposeTimer.current);
      sessionDisposeTimer.current = null;
    }
    return () => {
      sessionDisposeTimer.current = setTimeout(() => session.dispose(), 0);
    };
  }, [session]);

  const handleToolChange = useCallback(
    (toolId: string) => session.editorStore.getState().setActiveTool(toolId),
    [session],
  );
  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );
  const handleExport = async (): Promise<void> => {
    if (exportInProgressRef.current) return;

    exportInProgressRef.current = true;

    try {
      if (session.textEdit.getSnapshot()) {
        throw new Error(
          "ابتدا ویرایش متن را به پایان برسانید و آن را به منحنی تبدیل کنید.",
        );
      }

      // Capture the document before waiting for lazy imports.
      const document = session.documentStore.getState().getDocument();

      const selectedIds = session.editorStore.getState().selectedIds.slice();
      const { exportAndDownload } =
        await import("./commands/export/exportDocumentToSvg");
      await exportAndDownload(document, selectedIds, "Tabloyar-design");
      session.documentStore.getState().setLastOperation("خروجی SVG ایجاد شد");
    } catch (error) {
      console.error("SVG export failed:", error);

      window.alert(
        error instanceof Error ? error.message : "خطا در تولید خروجی SVG",
      );
    } finally {
      exportInProgressRef.current = false;
    }
  };
  const canExport = useSyncExternalStore(
    session.documentStore.subscribe,
    () =>
      session.documentStore
        .getState()
        .getDocument()
        .items.some((item) => item.visible && item.type !== "group"),
    () => false,
  );

  return (
    <TransformPreviewContext.Provider value={previewStore}>
      <div
        data-sketch-root=""
        className="flex h-full min-h-0 w-full flex-col overflow-hidden"
      >
        <div className="shrink-0 overflow-x-auto">
          <SketchHeader
            canClearPage={canClearPage}
            onClearPage={openClearDialog}
            onExport={handleExport}
            documentName={documentName}
            onRename={handleRename}
            saveStatus={saveStatus}
            lastOperation={lastOperation}
            opportunityTitle={opportunity?.title}
            canExport={canExport}
          />
        </div>
        {/* نوار ابزار اصلی */}
        <div className="min-w-0 shrink-0 overflow-x-auto">
          <SketchToolbar
            session={session}
            canUndo={canUndo}
            canRedo={canRedo}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            activeToolId={activeToolId}
            onToolChange={handleToolChange}
          />
        </div>
        {/* محیط اصلی طراحی */}
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <SketchWorkspace ref={workspaceRef} session={session} />
        </div>
      </div>
      <Modal
        isOpen={clearOpen}
        onOpenChange={setClearOpen}
        modalName="تمام اشیای صفحه حذف شوند؟"
        modalClassName="max-w-sm"
        isDismissable
      >
        <p className="heading-4 text-font-error">تمام اشیای صفحه حذف شوند؟</p>
        <div className="flex justify-end gap-2">
          <Button
            autoFocus
            variant="outlined"
            onPress={() => setClearOpen(false)}
          >
            انصراف
          </Button>
          <Button color="error" onPress={confirmClearPage}>
            حذف همه
          </Button>
        </div>
      </Modal>
    </TransformPreviewContext.Provider>
  );
};

export default SketchPage;
