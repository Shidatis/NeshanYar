"use client";

import { useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { useModalRef } from "st/hooks/ModalRef";
import CompleteOpportunityDesignModal from "./components/CompleteOpportunityDesignModal";
import SketchPageSetup from "./components/SketchPageSetup";
import SketchHeader, { type HeaderCommand } from "./SketchHeader";
import SketchToolbar from "@/modules/dashboard/sketch/SketchToolbar";
import sketchChrome from "./SketchResponsiveControls.module.css";
import { ExportDiagnosticContext, useExportDiagnostics } from "./workspace/canvas/ExportDiagnostics";
import SketchWorkspace, {
  type SketchWorkspaceHandle,
} from "@/modules/dashboard/sketch/workspace/SketchWorkspace";
import {
  createTransformPreviewStore,
  TransformPreviewContext,
} from "./workspace/transformPreview";
import { useState } from "react";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import { exportSnapshot } from "./commands/export/exportSnapshot";
import { pricingDocument } from "./commands/export/pricingDocument";
import { useSyncExternalStore } from "react";
import { useApiMutation } from "st/hooks/useApi";
import { useRouter, useSearchParams } from "next/navigation";
import Button from "st/components/Button";
import Modal from "st/components/Modal/Modal";
import {
  loadSketchBoot,
  sketchStorageKey,
  type SketchBoot,
} from "./application/persistence/activeSketchDesign";
import { createLocalSketchStorage, getBrowserKeyValueStore } from "./application/persistence/sketchDocumentStorage";
import { useUserStore } from "st/store/user";
import {
  createSketchAutosave,
  type SketchSaveStatus,
} from "@/modules/dashboard/sketch/application/persistence/sketchAutosave";
import { useSalesOpportunityDetail } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const SketchPage = () => {
  const userId = useUserStore(state => state.user?.id);
  const workspaceId = useUserStore(state => state.user?.activeWorkspace?.id);
  const storageKey = userId ? sketchStorageKey(userId, workspaceId) : null;
  const searchParams = useSearchParams();
  const opportunityId =
    searchParams.get("source") === "opportunity"
      ? searchParams.get("id")?.trim() || null
      : null;
  const currentContext = useRef({ opportunityId, storageKey });
  useLayoutEffect(() => {
    currentContext.current = { opportunityId, storageKey };
  }, [opportunityId, storageKey]);
  const isCurrent = useCallback(
    (id: string | null) => currentContext.current.opportunityId === id &&
      currentContext.current.storageKey === storageKey,
    [storageKey],
  );
  if (!storageKey) return null;
  return (
    <SketchContextLoader
      key={JSON.stringify([storageKey, opportunityId])}
      storageKey={storageKey}
      opportunityId={opportunityId}
      isCurrent={isCurrent}
    />
  );
};

const SketchContextLoader = ({
  storageKey,
  opportunityId,
  isCurrent,
}: {
  storageKey: string;
  opportunityId: string | null;
  isCurrent: (id: string | null) => boolean;
}) => {
  const [boot, setBoot] = useState<SketchBoot | null>(null);
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      // StrictMode cleanup must cancel loading before it writes a new design.
      if (!active) return;
      setBoot(loadSketchBoot(opportunityId, createLocalSketchStorage(getBrowserKeyValueStore(), storageKey)));
    });
    return () => {
      active = false;
    };
  }, [opportunityId, storageKey]);
  if (!boot)
    return (
      <div className="body-base text-font-neutral flex h-full w-full items-center justify-center">
        در حال بارگذاری طرح…
      </div>
    );
  return <SketchEditor boot={boot} storageKey={storageKey} isCurrent={isCurrent} />;
};

const SketchEditor = ({
  boot,
  storageKey,
  isCurrent,
}: {
  boot: SketchBoot;
  storageKey: string;
  isCurrent: (id: string | null) => boolean;
}) => {
  const { detail: opportunity } = useSalesOpportunityDetail(
    boot.opportunityId ?? undefined,
  );
  const { canOperate } = usePlanAccess();
  const canWriteDesign = canOperate("design");
  const readOnly = !canWriteDesign;
  const notifyPlanLock = useNotifyPlanLock();
  const [session] = useState(() =>
    createSketchSession(boot.document, boot.viewport),
  );
  const [saveStatus, setSaveStatus] = useState<SketchSaveStatus>(() => ({
    state: boot.notice ? "error" : boot.initiallySaved ? "saved" : "unsaved",
    savedAt: boot.baseline?.savedAt ?? null,
    message: boot.notice,
  }));
  useEffect(() => {
    if (readOnly) return;
    const autosave = createSketchAutosave(session.documentStore, boot.storage, {
      baseline: boot.baseline,
      initiallySaved: boot.initiallySaved,
      writerId: boot.writerId,
      opportunityId: boot.opportunityId,
      isCurrent: () => isCurrent(boot.opportunityId),
      viewportStore: session.viewportStore,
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
      if (event.key === storageKey) autosave.notifyExternalWrite();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("storage", onStorage);
      if (isCurrent(boot.opportunityId)) flush();
      unsubscribe();
      autosave.dispose();
    };
  }, [session, boot, isCurrent, readOnly, storageKey]);
  useEffect(() => {
    if (readOnly) return;
    const controller = new AbortController();
    void import("./commands/import-svg/restoreAssistantText")
      .then(({ restoreAssistantText }) => restoreAssistantText(session, controller.signal))
      .catch(error => console.warn("Assistant text recovery failed", error));
    return () => controller.abort();
  }, [session, readOnly]);
  const lastOperation = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().lastOperation,
    () => null,
  );

  const [previewStore] = useState(createTransformPreviewStore);
  const [multiSelect, setMultiSelect] = useState(false);
  const { diagnostic, exportSvg } = useExportDiagnostics(session);
  const headerCommand = useRef<((command: HeaderCommand) => void) | null>(null);
  const workspaceRef = useRef<SketchWorkspaceHandle>(null);
  const exportInProgressRef = useRef(false);
  const liveRef = useRef(true);
  useEffect(() => {
    liveRef.current = true;
    return () => {
      liveRef.current = false;
    };
  }, []);
  const [clearOpen, setClearOpen] = useState(false);
  const [measurementCount, setMeasurementCount] = useState(0);
  const canClearPage = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().items.length > 0,
    () => false,
  );
  const openClearDialog = useCallback(() => setClearOpen(true), []);
  const confirmClearPage = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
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
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    session.documentStore.getState().undo();
  }, [session, readOnly, notifyPlanLock]);

  const handleRedo = useCallback(() => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    session.documentStore.getState().redo();
  }, [session, readOnly, notifyPlanLock]);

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
    (toolId: string) => {
      if (
        readOnly &&
        toolId !== "select" &&
        toolId !== "hand" &&
        toolId !== "ruler"
      ) {
        return;
      }
      setMultiSelect(false);
      session.editorStore.getState().setActiveTool(toolId);
    },
    [session, readOnly],
  );
  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );
  const pageOrientation = useSyncExternalStore(
    session.documentStore.subscribe,
    () => {
      const { width, height } = session.documentStore.getState().getDocument().page;
      return width >= height ? "landscape" : "portrait";
    },
    () => {
      const { width, height } = boot.document.page;
      return width >= height ? "landscape" : "portrait";
    },
  );
  const displayUnit = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument().displayUnit,
    () => boot.document.displayUnit,
  );
  const router = useRouter();
  const completeDesignRef = useModalRef();
  const pageSetupRef = useModalRef();
  useEffect(() => {
    if (readOnly || !boot.needsPageSetup) return;
    pageSetupRef.current.open();
  }, [boot.needsPageSetup, pageSetupRef, readOnly]);
  const [isCompleting, setIsCompleting] = useState(false);
  const uploadDesign = useApiMutation<{ data?: { url?: string } }, FormData>({
    url: "/upload/file", method: "POST", hasSuccessToast: false, hasErrorToast: false,
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const downloadInProgress = useRef(false);
  const handleDownload = async () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    if (downloadInProgress.current) return;
    downloadInProgress.current = true;
    setIsDownloading(true);
    try {
      const document = exportSnapshot(session);
      const { downloadSvg } = await import("./commands/export/downloadSvg");
      const svg = await exportSvg(document);
      if (!svg) return;
      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      const filename = (document.name.trim() || "Tabloyar-design").replace(/[<>:"/\\|?*\x00-\x1f]/g, "-");
      downloadSvg(svg, filename + ".svg");
    } catch (error) {
      if (liveRef.current && isCurrent(boot.opportunityId)) {
        window.alert(error instanceof Error ? error.message : "خروجی SVG ناموفق بود.");
      }
    } finally {
      downloadInProgress.current = false;
      if (liveRef.current) setIsDownloading(false);
    }
  };
  const handleExport = async (): Promise<void> => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    if (exportInProgressRef.current) return;

    exportInProgressRef.current = true;
    setIsCompleting(true);

    try {
      // Capture the document before waiting for lazy imports.
      const document = pricingDocument(exportSnapshot(session));

      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      const svg = await exportSvg(document);
      if (!svg) return;
      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      const body = new FormData();
      body.append("file", new File([svg], "Tabloyar-design.svg", { type: "image/svg+xml" }));
      const uploaded = await uploadDesign.mutateAsync({ url: "/upload/file", body });
      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      const fileAddress = uploaded.data?.url;
      if (!fileAddress?.trim()) throw new Error("آدرس فایل آپلودشده دریافت نشد؛ دوباره تلاش کنید.");
      const params = new URLSearchParams({ fileAddress });
      if (boot.opportunityId) {
        params.set("source", "opportunity"); params.set("id", boot.opportunityId);
      }
      router.push("/dashboard/pricing?" + params.toString());
      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      session.documentStore.getState().setLastOperation("طرح آپلود شد");
    } catch (error) {
      if (!liveRef.current || !isCurrent(boot.opportunityId)) return;
      console.error("SVG export failed:", error);

      window.alert(
        error instanceof Error ? error.message : "خطا در اتمام طراحی و آپلود طرح",
      );
    } finally {
      exportInProgressRef.current = false;
      if (liveRef.current) setIsCompleting(false);
    }
  };
  const hasDraftText = useSyncExternalStore(
    session.textEdit.subscribe,
    () => Boolean(session.textEdit.getSnapshot()?.draft.text.trim()),
    () => false,
  );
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
        className={`${sketchChrome.sketchRoot} flex h-full min-h-0 w-full max-w-full flex-col overflow-hidden`}
      >
        <div className="min-w-0 max-w-full shrink-0 overflow-hidden">
          <SketchHeader
            commandRef={headerCommand}
            session={session}
            onDownload={() => void handleDownload()}
            isDownloading={isDownloading}
            onOpenSvg={() => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              workspaceRef.current?.openSvg();
            }}
            onImportSvg={() => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              workspaceRef.current?.importSvg();
            }}
            onPageSetup={() => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              pageSetupRef.current.open();
            }}
            canClearPage={canClearPage || measurementCount > 0}
            onClearPage={openClearDialog}
            onExport={() => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              if (boot.opportunityId) completeDesignRef.current.open();
              else void handleExport();
            }}
            readOnly={readOnly}
            opportunityTitle={boot.opportunityId ? opportunity?.title : null}
            canExport={canExport || hasDraftText}
            isCompleting={isCompleting}
          />
        </div>
        {/* نوار ابزار اصلی */}
        <div className="min-w-0 max-w-full shrink-0 overflow-hidden">
          <SketchToolbar
            onArrange={(mode) => workspaceRef.current?.arrangeSelection(mode)}
            multiSelect={multiSelect && activeToolId === "select"}
            onToggleMultiSelect={() => {
              session.editorStore.getState().setActiveTool("select");
              setMultiSelect(!(multiSelect && activeToolId === "select"));
            }}
            onGroup={(ungroup, all) => workspaceRef.current?.groupSelection(ungroup, all)}
            session={session}
            canUndo={canUndo}
            canRedo={canRedo}
            handleUndo={handleUndo}
            handleRedo={handleRedo}
            readOnly={readOnly}
            activeToolId={activeToolId}
            onToolChange={handleToolChange}
            pageOrientation={pageOrientation}
            onPageOrientationChange={(orientation) => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              session.setPageOrientation(orientation);
            }}
            displayUnit={displayUnit}
            onUnitChange={(unit) => {
              if (readOnly) {
                notifyPlanLock?.("design");
                return;
              }
              const store = session.documentStore.getState();
              if (store.getDocument().displayUnit === unit) return;
              store.applyChange(
                { document: { displayUnit: unit } },
                "واحد نمایش تغییر کرد",
              );
            }}
            measureActive={activeToolId === "ruler"}
            onToggleMeasure={() => {
              handleToolChange(activeToolId === "ruler" ? "select" : "ruler");
            }}
          />
        </div>
        {/* محیط اصلی طراحی */}
        <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
          <ExportDiagnosticContext.Provider value={diagnostic}>
            <SketchWorkspace onHeaderCommand={command => headerCommand.current?.(command)} operationStatus={saveStatus.state === "error" ? `خطا در ذخیره: ${saveStatus.message ?? ""}` : (lastOperation ?? "آماده طراحی")} onPageSetup={() => { if (readOnly) { notifyPlanLock?.("design"); return; } pageSetupRef.current.open(); }} multiSelect={multiSelect && activeToolId === "select"} ref={workspaceRef} session={session} onMeasurementCountChange={setMeasurementCount} readOnly={readOnly} />
          </ExportDiagnosticContext.Provider>
        </div>
      </div>
      {boot.opportunityId && <CompleteOpportunityDesignModal
        exportSvg={exportSvg}
        ref={completeDesignRef}
        session={session}
        opportunityId={boot.opportunityId}
        isCurrent={() => liveRef.current && isCurrent(boot.opportunityId)}
        onComplete={(svgUrl) => {
          const params = new URLSearchParams({ fileAddress: svgUrl, source: "opportunity", id: boot.opportunityId! });
          router.push("/dashboard/pricing?" + params.toString());
        }}
      />}
      <SketchPageSetup
        session={session}
        ref={pageSetupRef}
      />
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
