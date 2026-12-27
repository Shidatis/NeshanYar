"use client";
import type { HeaderCommand } from "../SketchHeader";
import type { DesignCommand } from "./designShortcuts";
import { moveSelectionOperation } from "../operations/move-selection/definition";
import { toDocumentUnit } from "../domain/documents/primitives";
import { createItemVisibilityResolver, getOutermostGroupId } from "../domain/groups/groupTree";
import { ResponsiveModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import SketchAppearanceSettings from "./canvasRight/settings/SketchAppearanceSettings";
import { convertSelectedTextToCurves, breakApartSelectedItems, weldSelectedItems, convertSelectedOutline } from "./canvasRight/settings/selectionActions";
import type { Point } from "../domain/documents";
import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";

import { groupSelectionOperation } from "../operations/group-selection/definition";
import { ungroupSelectionOperation } from "../operations/ungroup-selection/definition";
import {
  alignmentSelectionIds,
  alignSelectionOperation,
  type Alignment,
} from "../operations/align-selection/definition";

import {
  useSyncExternalStore,
  useEffect,
  useCallback,
  useRef,
  useImperativeHandle,
  type DragEvent,
  type Ref,
  useState,
} from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "@/modules/dashboard/sketch/workspace/layers/SketchLayers";
import { cutDocument, type PaperRuntime } from "../commands/knife";
import { loadScript } from "../domain/text/curves/vectorRuntime";
import SketchCanvas, {
  type SketchCanvasHandle,
} from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";
import { removeSketchItems } from "@/modules/dashboard/sketch/application/editor/removeSketchItems";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "@/modules/dashboard/sketch/workspace/canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import { selectAllCanvasItems } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { isPanelInLayout } from "./layout/workspaceLayout";
import {
  copySketchSelection,
  pasteSketchClipboard,
  duplicateSketchSelection,
} from "@/modules/dashboard/sketch/application/clipboard/clipboardActions";
import type { SketchTransformPreview } from "./transformPreview";
import {
  importSvgFileIntoSession,
  isSvgFile,
  pickAndImportSvg,
} from "@/modules/dashboard/sketch/commands/import-svg/importSvgIntoSession";
import { createWorkspaceControllers } from "./utils/workspaceControllers";
import PlanLockCapture from "@/modules/dashboard/subscription/PlanLockCapture";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import { useWorkspacePreview } from "./hooks/useWorkspacePreview";
import { useWorkspaceSelection } from "./hooks/useWorkspaceSelection";
import { useWorkspaceResize } from "./hooks/useWorkspaceResize";
import { useWorkspaceMove } from "./hooks/useWorkspaceMove";
import { useWorkspaceRotation } from "./hooks/useWorkspaceRotation";
import { useWorkspaceMarquee } from "./hooks/useWorkspaceMarquee";
import { useWorkspaceText } from "./hooks/useWorkspaceText";
import { useWorkspaceDraw } from "./hooks/useWorkspaceDraw";
import { useWorkspaceHistory } from "./hooks/useWorkspaceHistory";
import { useWorkspaceLayout } from "./hooks/useWorkspaceLayout";
import WorkspaceDrawers, {
  WorkspacePanelBar,
} from "./components/WorkspaceDrawers";
import WorkspaceOpenDialog from "./components/WorkspaceOpenDialog";
import { restoreCustomFonts } from "../commands/fonts/customFonts";
import SketchArrange, { useArrangeItems } from "../components/SketchArrange";
import {
  arrangeSelectionOperation,
  type ArrangeMode,
} from "../operations/arrange-selection/definition";
import SketchAlignment from "../components/SketchAlignment";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import SketchSelectionProperties from "../SketchSelectionProperties";
export type { SketchTransformPreview } from "./transformPreview";

export interface SketchWorkspaceHandle {
  arrangeSelection(mode: ArrangeMode): boolean;
  clearPage(): boolean;
  openSvg(): void;
  importSvg(): void;
  alignSelection(mode: Alignment): boolean;
  groupSelection(ungroup: boolean, all?: boolean): boolean;
}

interface SketchWorkspaceProps {
  onHeaderCommand?: (command: HeaderCommand) => void;
  operationStatus?: string;
  onPageSetup?: () => void;
  multiSelect?: boolean;
  ref?: Ref<SketchWorkspaceHandle>;
  onMeasurementCountChange?: (count: number) => void;
  session: SketchSession;
  onPreviewChange?: (preview: SketchTransformPreview | null) => void;
  readOnly?: boolean;
}

const SketchWorkspace = ({
  onHeaderCommand,
  operationStatus,
  onPageSetup,
  multiSelect,
  onMeasurementCountChange,
  ref,
  session,
  onPreviewChange,
  readOnly = false,
}: SketchWorkspaceProps) => {
  const notifyPlanLock = useNotifyPlanLock();
  // ---------------------------------------------------------------------------
  // Store subscriptions
  // ---------------------------------------------------------------------------
  const handleActiveToolChange = useCallback(
    (toolId: string) => {
      if (
        readOnly &&
        toolId !== "select" &&
        toolId !== "hand" &&
        toolId !== "ruler"
      ) {
        notifyPlanLock?.("design");
        return;
      }
      session.editorStore.getState().setActiveTool(toolId);
    },
    [session, readOnly, notifyPlanLock],
  );
  const viewport = useSyncExternalStore(
    session.viewportStore.subscribe,
    session.viewportStore.getState,
    session.viewportStore.getState,
  );
  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );
  useEffect(() => {
    let active = true;
    void restoreCustomFonts(document.customFonts).catch((error) => {
      if (active)
        window.alert(
          error instanceof Error ? error.message : "بازیابی فونت ناموفق بود.",
        );
    });
    return () => {
      active = false;
    };
  }, [document.customFonts]);
  const selectedIds = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().selectedIds,
    () => session.editorStore.getState().selectedIds,
  );
  const activeToolId = useSyncExternalStore(
    session.editorStore.subscribe,
    () => session.editorStore.getState().activeToolId,
    () => "select",
  );

  // ---------------------------------------------------------------------------
  // Shared workspace state: gesture controllers (created once), preview and
  // the Resize / Rotate selection mode used by every interaction.
  // ---------------------------------------------------------------------------
  const [controllers] = useState(createWorkspaceControllers);
  const preview = useWorkspacePreview(session, document, onPreviewChange);
  const { previewStore, previewDocument, setPreviewDocument, renderDocument } =
    preview;
  const [openSvgConfirmOpen, setOpenSvgConfirmOpen] = useState(false);
  const canvasRef = useRef<SketchCanvasHandle>(null);
  const propertiesRef = useRef<HTMLDetailsElement>(null);
  const [transformMode, setTransformMode] =
    useState<SelectionTransformMode>("resize");

  // ---------------------------------------------------------------------------
  // Interactions
  // ---------------------------------------------------------------------------
  const gesture = { session, viewport, controllers, preview, setTransformMode };
  const text = useWorkspaceText({ ...gesture, activeToolId, selectedIds });
  const { textAnchorRef, commitTextDraft } = text;
  const selection = useWorkspaceSelection({
    ...gesture,
    document,
    selectedIds,
    textEdit: text.textEdit,
  });
  const resize = useWorkspaceResize({ ...gesture, document, selectedIds });
  const marquee = useWorkspaceMarquee(gesture);
  const move = useWorkspaceMove(gesture);
  const rotate = useWorkspaceRotation({
    ...gesture,
    document,
    selectedIds,
    transformMode,
  });
  const draw = useWorkspaceDraw({ ...gesture, document, activeToolId, text });
  useWorkspaceHistory(session, controllers, !readOnly);
  const {
    sectionRef,
    layout,
    layoutMode,
    drawerPanel,
    drawerPanels,
    setOpenPanel,
    closeDrawer,
    drawerOpenChange,
  } = useWorkspaceLayout();

  const handleDuplicateSelection = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    const result = duplicateSketchSelection(session);

    if (result) {
      setPreviewDocument(null);
      setTransformMode("resize");
    }

    return result;
  };

  const handleDeleteSelection = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    return (
      !canvasRef.current?.isGestureActive() &&
      removeSketchItems(session, "selection", () => {
        setPreviewDocument(null);
        setTransformMode("resize");
      })
    );
  };

  const handleClearPage = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    const clearView = () => {
      canvasRef.current?.endGestureForClear();
      textAnchorRef.current = null;
      setPreviewDocument(null);
      setTransformMode("resize");
    };
    const removed = removeSketchItems(session, "page", clearView);
    if (!removed) {
      session.textEdit.end();
      session.textPreview.set(null);
      clearView();
    }
    return removed;
  };

  const selectionActionBusy = useRef(false);
  const handleConvertOutline = async () => {
    if (readOnly) return notifyPlanLock?.("design");
    if (selectionActionBusy.current || canvasRef.current?.isGestureActive()) return;
    selectionActionBusy.current = true;
    try {
      await convertSelectedOutline(session);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "تبدیل حاشیه ناموفق بود.");
    } finally {
      selectionActionBusy.current = false;
    }
  };

  const handleGroupSelection = (ungroup: boolean, all = false, layerId?: string): boolean => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive())
      return false;
    const store = session.documentStore.getState();
    const editor = session.editorStore.getState();
    const context = {
      document: store.getDocument(),
      selectedIds: layerId === undefined ? editor.selectedIds : [layerId],
    };
    const groupId = createSketchId();
    const change = ungroup
      ? ungroupSelectionOperation.buildChange(context, { all })
      : groupSelectionOperation.buildChange(context, { groupId });
    if (!change) return false;
    store.applyChange(change, ungroup ? "گروه باز شد" : "اشیا گروه‌بندی شدند");
    const nextSelection = ungroup
      ? [...new Set([
          ...context.selectedIds.filter(id => !change.remove?.includes(id)),
          ...(change.update ?? []).map(item => item.id),
        ])]
      : [groupId];
    editor.selectItems(nextSelection, "replace");
    return true;
  };

  const handleAlignSelection = (mode: Alignment, pointer?: Point): boolean => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    if (move.handleMoveAlign(mode)) return true;
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive())
      return false;
    const store = session.documentStore.getState();
    const document = store.getDocument();
    const selectedIds = alignmentSelectionIds(document, session.editorStore.getState().selectedIds,
      mode, pointer, session.viewportStore.getState().zoom);
    const change = alignSelectionOperation.buildChange({ document, selectedIds }, mode);
    if (!change) return false;
    store.applyChange(change, "تراز اشیا");
    return true;
  };

  const handleArrangeSelection = (mode: ArrangeMode, page = false): boolean => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return false;
    }
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive())
      return false;
    const store = session.documentStore.getState();
    const items = store.getDocument().items;
    const ids = session.editorStore.getState().selectedIds;
    const change = arrangeSelectionOperation.buildChange(
      {
        document: store.getDocument(),
        selectedIds: page ? [...new Set(ids.map(id => getOutermostGroupId(items, id)))] : ids,
      },
      mode,
    );
    if (!change) return false;
    store.applyChange(change, "ترتیب قرارگیری تغییر کرد");
    return true;
  };
  const arrangeItems = useArrangeItems(session, handleArrangeSelection);

  const handleImportSvg = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    pickAndImportSvg(session);
  };
  const handleOpenSvg = () => {
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive())
      return;
    if (session.documentStore.getState().getDocument().items.length > 0) {
      setOpenSvgConfirmOpen(true);
      return;
    }
    pickAndImportSvg(session, "replace");
  };
  const [appearanceDialog, setAppearanceDialog] = useState<"fill" | "stroke" | null>(null);
  const closeAppearance = (open: boolean) => { if (!open) setAppearanceDialog(null); };
  const nudge = (delta: Point) => {
    if (readOnly || session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive()) return false;
    const store = session.documentStore.getState();
    const change = moveSelectionOperation.buildChange({
      document: store.getDocument(), selectedIds: session.editorStore.getState().selectedIds,
    }, { dx: toDocumentUnit(delta.x, "mm"), dy: toDocumentUnit(delta.y, "mm") });
    if (!change) return false;
    store.applyChange(change, "جابه‌جایی با صفحه‌کلید");
    return true;
  };

  const handleCommand = (command: DesignCommand): boolean => {
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive()) return false;
    switch (command) {
      case "next":
      case "previous": {
        const items = session.documentStore.getState().getDocument().items;
        const visible = createItemVisibilityResolver(items);
        const roots = items.filter(item => !item.parentId && visible(item.id));
        if (!roots.length) return false;
        const editor = session.editorStore.getState();
        const current = getOutermostGroupId(items, editor.selectedIds[0] ?? "");
        const i = roots.findIndex(item => item.id === current);
        const next = command === "next" ? i + 1 : (i < 0 ? 0 : i) - 1;
        handleActiveToolChange("select");
        editor.selectItems([roots[(next + roots.length) % roots.length].id], "replace");
        return true;
      }
      case "rectangle": case "circle": case "ellipse": case "text": case "pentagon":
      case "knife": case "select": case "ruler":
        handleActiveToolChange(command);
        return true;
      case "help": case "assistant": case "download":
        onHeaderCommand?.(command);
        return true;
      case "open": handleOpenSvg(); return true;
      case "import": handleImportSvg(); return true;
      case "front": case "back": case "forward": case "backward":
        return handleArrangeSelection(command);
      case "pageFront": case "pageBack":
        return handleArrangeSelection(command === "pageFront" ? "front" : "back", true);
    }
    if (!session.editorStore.getState().selectedIds.length) return false;
    if (readOnly) {
      notifyPlanLock?.("design");
      return true;
    }
    if (command === "fill" || command === "stroke") {
      setAppearanceDialog(command);
      return true;
    }
    if (selectionActionBusy.current) return true;
    const actions = { curves: convertSelectedTextToCurves, apart: breakApartSelectedItems, weld: weldSelectedItems };
    selectionActionBusy.current = true;
    void actions[command](session)
      .catch(error => window.alert(error instanceof Error ? error.message : "عملیات ناموفق بود."))
      .finally(() => { selectionActionBusy.current = false; });
    return true;
  };
  const svgDropBusyRef = useRef(false);
  const handleCanvasDragOver = (event: DragEvent<HTMLDivElement>) => {
    const items = event.dataTransfer?.items;
    if (!items?.length) return;
    const hasFile = Array.from(items).some((item) => item.kind === "file");
    if (!hasFile) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };
  const handleCanvasDrop = (event: DragEvent<HTMLDivElement>) => {
    const files = event.dataTransfer?.files;
    if (!files?.length) return;
    const svg = Array.from(files).find(isSvgFile);
    if (!svg) return;
    event.preventDefault();
    if (readOnly) {
      notifyPlanLock?.("design");
      return;
    }
    if (canvasRef.current?.isGestureActive()) return;
    if (session.textEdit.getSnapshot()) {
      window.alert("ابتدا ویرایش متن را به پایان برسانید.");
      return;
    }
    if (svgDropBusyRef.current) return;
    svgDropBusyRef.current = true;
    void importSvgFileIntoSession(session, svg, "append")
      .catch((error: unknown) => {
        console.error("SVG drop failed:", error);
        window.alert(
          error instanceof Error
            ? error.message
            : "افزودن فایل SVG ناموفق بود.",
        );
      })
      .finally(() => {
        svgDropBusyRef.current = false;
      });
  };

  useImperativeHandle(ref, () => ({
    arrangeSelection: handleArrangeSelection,
    openSvg: handleOpenSvg,
    importSvg: handleImportSvg,
    clearPage: handleClearPage,
    alignSelection: handleAlignSelection,
    groupSelection: handleGroupSelection,
  }));

  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  return (
    <section
      ref={sectionRef}
      dir="rtl"
      data-layout-mode={layoutMode}
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {appearanceDialog && !readOnly && (
        <ResponsiveModal isOpen onOpenChange={closeAppearance}
          modalName={appearanceDialog === "fill" ? "رنگ داخل" : "تنظیمات حاشیه"}
          desktopModalClassName="w-full max-w-[440px]">
          <ModalHeader title={appearanceDialog === "fill" ? "رنگ داخل" : "تنظیمات حاشیه"} onOpenChange={closeAppearance} />
          {appearanceDialog === "fill" ? (
            <SketchColorPalette session={session} colors={COLORS} grid />
          ) : (
            <SketchAppearanceSettings session={session} displayUnit={document.displayUnit}
              items={document.items.filter(item => selectedIds.includes(item.id))}
              onActionComplete={() => closeAppearance(false)} />
          )}
        </ResponsiveModal>
      )}
      {/* پنل تنظیمات - سمت راست */}
      {isPanelInLayout("palette", layoutMode) && (
        <PlanLockCapture locked={readOnly} feature="design">
          <SketchColorPalette session={session} colors={COLORS} />
        </PlanLockCapture>
      )}
      {isPanelInLayout("settings", layoutMode) && (
        <PlanLockCapture locked={readOnly} feature="design">
          <SketchSettings
            session={session}
            previewDocument={previewStore ? null : previewDocument}
            onCommitText={commitTextDraft}
          />
        </PlanLockCapture>
      )}{" "}
      {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div
        className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
        onDragOver={handleCanvasDragOver}
        onDrop={handleCanvasDrop}
      >
        {drawerPanels.length > 0 && (
          <WorkspacePanelBar
            onPageSetup={onPageSetup}
            drawerPanels={drawerPanels}
            drawerPanel={drawerPanel}
            setOpenPanel={setOpenPanel}
          />
        )}
        <SketchCanvas
          multiSelect={multiSelect}
          onMeasurementCountChange={onMeasurementCountChange}
          ref={canvasRef}
          onDeleteSelection={handleDeleteSelection}
          onAlignSelection={handleAlignSelection}
          arrangeItems={arrangeItems}
          quickSelectionControls={
            <>
              <PlanLockCapture locked={readOnly} feature="design">
              <SketchArrange
                session={session}
                onArrange={handleArrangeSelection}
              />
              <SketchAlignment
                compact
                session={session}
                onAlign={handleAlignSelection}
                onGroup={handleGroupSelection}
              />
              </PlanLockCapture>
              <details ref={propertiesRef} className="static">
                <summary className="body-base focus-ring rounded-8r bg-surface-default flex h-7 cursor-pointer list-none items-center px-2 shadow-sm">
                  ابعاد و زاویه
                </summary>
                <PlanLockCapture locked={readOnly} feature="design">
                <div dir="rtl" className="border-border-subtle bg-surface-default absolute inset-x-0 bottom-full mb-1 flex items-center gap-2 rounded-lg border p-2 shadow-sm">
                  <div className="min-w-0 flex-1 overflow-x-auto">
                    <SketchSelectionProperties session={session} stacked />
                  </div>
                  <Button
                    aria-label="اعمال ابعاد و زاویه"
                    size="sm"
                    className="h-10 shrink-0 px-3"
                    onPress={() => {
                      const panel = propertiesRef.current;
                      if (!panel) return;
                      // PropertyInput commits on blur, including on touch keyboards.
                      panel.querySelector<HTMLInputElement>("input:focus")?.blur();
                      panel.open = false;
                      panel.querySelector("summary")?.focus({ preventScroll: true });
                    }}
                  >
                    اعمال
                  </Button>
                </div>
                </PlanLockCapture>
              </details>
              {drawerPanels.some(
                (panel) => panel === "settings" || panel === "layers",
              ) && (
                <ActionMenu
                  ariaLabel="ابزارهای بیشتر"
                  placement="top"
                  trigger={
                    <Button
                      color="ghost"
                      variant="outlined"
                      size="sm"
                      className="shadow-sm"
                    >
                      بیشتر
                    </Button>
                  }
                  items={drawerPanels.flatMap((panel) => {
                    if (panel === "palette") return [];
                    return [
                      {
                        id: panel,
                        label: panel === "settings" ? "تنظیمات شکل" : "لایه‌ها",
                        onAction: () => setOpenPanel(panel),
                      },
                    ];
                  })}
                />
              )}
            </>
          }
          onCommand={handleCommand}
          onNudge={nudge}
          onConvertOutline={handleConvertOutline}
          onGroupSelection={handleGroupSelection}
          onDuplicateSelection={handleDuplicateSelection}
          onSelectAll={() => {
            if (session.textEdit.getSnapshot()) return false;
            selectAllCanvasItems(
              session.documentStore.getState().getDocument(),
              session.editorStore.getState(),
            );
            return true;
          }}
          onCopySelection={() => copySketchSelection(session)}

          onPasteSelection={(target) => {
            if (readOnly) {
              notifyPlanLock?.("design");
              return false;
            }
            const result = pasteSketchClipboard(session, target);

            if (result) {
              setPreviewDocument(null);
              setTransformMode("resize");
            }

            return result;
          }}
          viewport={viewport}
          onZoomAt={session.viewportStore.zoomAt}
          onScaleAt={session.viewportStore.scaleAt}
          onPan={session.viewportStore.pan}
          onViewportRestore={session.viewportStore.setViewport}
          onFitToPage={session.fitToPage}
          onCanvasSizeChange={
            layout.ready ? session.updateCanvasSize : undefined
          }
          onPageOrientationChange={(orientation) => {
            if (readOnly) {
              notifyPlanLock?.("design");
              return;
            }
            session.setPageOrientation(orientation);
          }}
          onImportSvg={handleImportSvg}
          onOpenSvg={handleOpenSvg}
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
          document={renderDocument}
          operationStatus={operationStatus}
          rotationOriginalDocument={controllers.rotate.isActive() && previewDocument ? document : undefined}
          selectedIds={selectedIds}
          selectionBounds={selection.selectionBounds}
          rotationPivot={selection.rotationPivot}
          marqueeBounds={marquee.marqueeBounds}
          moveGuides={move.moveGuides}
          onDocumentPointerDown={selection.handleDocumentPointerDown}
          onResizeStart={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : resize.handleResizeStart
          }
          onResizeMove={resize.handleResizeMove}
          onResizeEnd={resize.handleResizeEnd}
          onResizeCancel={resize.handleResizeCancel}
          onMarqueeStart={marquee.handleMarqueeStart}
          onMarqueeMove={marquee.handleMarqueeMove}
          onMarqueeEnd={marquee.handleMarqueeEnd}
          onMarqueeCancel={marquee.handleMarqueeCancel}
          onMoveStart={readOnly ? undefined : move.handleMoveStart}
          onMoveMove={move.handleMoveMove}
          onMoveEnd={move.handleMoveEnd}
          onMoveCancel={move.handleMoveCancel}
          transformMode={transformMode}
          onRotateStart={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : rotate.handleRotateStart
          }
          onRotateMove={rotate.handleRotateMove}
          onRotateEnd={rotate.handleRotateEnd}
          onRotateCancel={rotate.handleRotateCancel}
          activeToolId={activeToolId}
          onCut={async (a,b,targets) => {
            if (readOnly) {
              notifyPlanLock?.("design");
              return;
            }
            const store=session.documentStore.getState();
            const editor=session.editorStore.getState();
            const before=store.getDocument();
            if(Math.hypot(a.x-b.x,a.y-b.y)*viewport.zoom<3)return;
            try {
              await loadScript("/lib/paper/paper-full.min.js");
              const current = session.editorStore.getState();
              if (
                store.getDocument() !== before ||
                current.activeToolId !== "knife" ||
                current.selectedIds.length !== editor.selectedIds.length ||
                current.selectedIds.some((id, i) => id !== editor.selectedIds[i]) ||
                session.textEdit.getSnapshot()
              ) return;
              const {change,textHit,unsupported,targetGroupId}=cutDocument((window as unknown as {paper:PaperRuntime}).paper,before,targets,a,b);
              if(change){
                store.applyChange(change,"برش شکل‌ها");
                const singleGroup = targets.length === 1 && before.items.some(
                  item => item.id === targets[0] && item.type === "group",
                );
                const nextIds = targetGroupId ? [targetGroupId] : singleGroup
                  ? targets : change.add!.map(({item}) => item.id);
                editor.selectItems(nextIds, "replace");
                return;
              }
              if(textHit)window.alert("برای برش متن، ابتدا آن را به منحنی تبدیل کنید.");
              else if(unsupported)store.setLastOperation("این SVG مسیر قابل برش ندارد.");
              else if(!change)store.setLastOperation("خط برش باید مسیر باز را قطع کند یا از دو لبهٔ شکل بسته بگذرد.");
            } catch {
              store.setLastOperation("برش انجام نشد. هندسهٔ شکل را بررسی کنید.");
            }
          }}
          onActiveToolChange={handleActiveToolChange}
          onDrawStart={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : draw.handleDrawStart
          }
          onDrawMove={draw.handleDrawMove}
          onDrawEnd={draw.handleDrawEnd}
          onDrawCancel={draw.handleDrawCancel}
          onTextPlace={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : text.handleTextPlace
          }
          onTextCreateStart={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : text.handleTextCreateStart
          }
          onTextEditAt={
            readOnly
              ? () => {
                  notifyPlanLock?.("design");
                  return false;
                }
              : text.handleTextEditAt
          }
          textDraft={text.textDraft}
          onTextDraftChange={text.handleTextDraftChange}
          onTextDraftCommit={commitTextDraft}
          onTextSelectionChange={text.handleTextSelectionChange}
          textFramePreview={text.textFramePreview}
          textOverflowFrames={text.textOverflowFrames}
        />
      </div>
      {/* پنل لایه‌ها - سمت چپ */}
      {isPanelInLayout("layers", layoutMode) && (
        <SketchLayers
          session={session}
          onUngroup={(id) => handleGroupSelection(true, false, id)}
          onDuplicate={handleDuplicateSelection}
          onDelete={handleDeleteSelection}
          onClear={handleClearPage}
          readOnly={readOnly}
        />
      )}
      {/* E-41-F-1 drawers: the same components, mounted only while open. */}
      <WorkspaceDrawers
        session={session}
        onUngroup={(id) => handleGroupSelection(true, false, id)}
        onDuplicate={handleDuplicateSelection}
        onDelete={handleDeleteSelection}
        onClear={handleClearPage}
        readOnly={readOnly}
        drawerPanel={drawerPanel}
        drawerOpenChange={drawerOpenChange}
        closeDrawer={closeDrawer}
        settingsPreviewDocument={previewStore ? null : previewDocument}
        onCommitText={commitTextDraft}
      />
      <WorkspaceOpenDialog
        isOpen={openSvgConfirmOpen}
        onOpenChange={setOpenSvgConfirmOpen}
        onConfirm={() => {
          setOpenSvgConfirmOpen(false);
          if (readOnly) {
            notifyPlanLock?.("design");
            return;
          }
          pickAndImportSvg(session, "replace");
        }}
      />
    </section>
  );
};

export default SketchWorkspace;

