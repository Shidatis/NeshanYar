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
import Button from "st/components/Button";
import Modal from "st/components/Modal/Modal";

const initialDocument: SketchDocument = {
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
};

const SketchPage = () => {
  const [session] = useState(() => createSketchSession(initialDocument));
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
      const { exportAndDownload } = await import("./commands/export/exportDocumentToSvg");
      await exportAndDownload(document, selectedIds, "Tabloyar-design");

    } catch (error) {
      console.error("SVG export failed:", error);

      window.alert(
        error instanceof Error ? error.message : "خطا در تولید خروجی SVG",
      );
    } finally {
      exportInProgressRef.current = false;
    }
  };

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
