"use client";
import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";

import { groupSelectionOperation } from "../operations/group-selection/definition";
import { ungroupSelectionOperation } from "../operations/ungroup-selection/definition";
import { alignSelectionOperation, type Alignment } from "../operations/align-selection/definition";

import {
  useSyncExternalStore,
  useEffect,
  useCallback,
  useRef,
  useImperativeHandle,
  type Ref,
  useState,
} from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "@/modules/dashboard/sketch/workspace/layers/SketchLayers";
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
import { pickAndImportSvg } from "@/modules/dashboard/sketch/commands/import-svg/importSvgIntoSession";
import { createWorkspaceControllers } from "./utils/workspaceControllers";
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
export type { SketchTransformPreview } from "./transformPreview";

export interface SketchWorkspaceHandle {
  clearPage(): boolean;
  alignSelection(mode: Alignment): boolean;
  groupSelection(ungroup: boolean): boolean;
}

interface SketchWorkspaceProps {
  ref?: Ref<SketchWorkspaceHandle>;
  onMeasurementCountChange?: (count: number) => void;
  session: SketchSession;
  onPreviewChange?: (preview: SketchTransformPreview | null) => void;
}

const SketchWorkspace = ({
  onMeasurementCountChange,
  ref,
  session,
  onPreviewChange,
}: SketchWorkspaceProps) => {
  // ---------------------------------------------------------------------------
  // Store subscriptions
  // ---------------------------------------------------------------------------
  const handleActiveToolChange = useCallback(
    (toolId: string) => {
      session.editorStore.getState().setActiveTool(toolId);
    },
    [session],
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
      if (active) window.alert(error instanceof Error ? error.message : "بازیابی فونت ناموفق بود.");
    });
    return () => { active = false; };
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
  useWorkspaceHistory(session, controllers);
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
    const result = duplicateSketchSelection(session);

    if (result) {
      setPreviewDocument(null);
      setTransformMode("resize");
    }

    return result;
  };

  const handleDeleteSelection = () =>
    removeSketchItems(session, "selection", () => {
      setPreviewDocument(null);
      setTransformMode("resize");
    });

  const handleClearPage = () => {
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

  const handleGroupSelection = (ungroup: boolean): boolean => {
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive()) return false;
    const store = session.documentStore.getState();
    const editor = session.editorStore.getState();
    const context = { document: store.getDocument(), selectedIds: editor.selectedIds };
    const groupId = createSketchId();
    const change = ungroup
      ? ungroupSelectionOperation.buildChange(context)
      : groupSelectionOperation.buildChange(context, { groupId });
    if (!change) return false;
    store.applyChange(change, ungroup ? "گروه باز شد" : "اشیا گروه‌بندی شدند");
    editor.selectItems(ungroup ? (change.update ?? []).map(item => item.id) : [groupId], "replace");
    return true;
  };

  const handleAlignSelection = (mode: Alignment): boolean => {
    if (move.handleMoveAlign(mode)) return true;
    if (session.textEdit.getSnapshot() || canvasRef.current?.isGestureActive()) return false;
    const store = session.documentStore.getState();
    const change = alignSelectionOperation.buildChange({
      document: store.getDocument(),
      selectedIds: session.editorStore.getState().selectedIds,
    }, mode);
    if (!change) return false;
    store.applyChange(change, "تراز اشیا");
    return true;
  };

  useImperativeHandle(ref, () => ({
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
      {/* پنل تنظیمات - سمت راست */}
      {isPanelInLayout("palette", layoutMode) && (
        <SketchColorPalette session={session} colors={COLORS} />
      )}
      {isPanelInLayout("settings", layoutMode) && (
        <SketchSettings
          session={session}
          previewDocument={previewStore ? null : previewDocument}
          onCommitText={commitTextDraft}
        />
      )}{" "}
      {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {drawerPanels.length > 0 && (
          <WorkspacePanelBar
            drawerPanels={drawerPanels}
            drawerPanel={drawerPanel}
            setOpenPanel={setOpenPanel}
          />
        )}
        <SketchCanvas
          onMeasurementCountChange={onMeasurementCountChange}
          ref={canvasRef}
          onDeleteSelection={handleDeleteSelection}
          onAlignSelection={handleAlignSelection}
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
          onPageOrientationChange={session.setPageOrientation}
          onUnitChange={(unit) => {
            const store = session.documentStore.getState();

            if (store.getDocument().displayUnit === unit) return;

            store.applyChange(
              { document: { displayUnit: unit } },
              "واحد نمایش تغییر کرد",
            );
          }}
          onImportSvg={() => pickAndImportSvg(session)}
          onOpenSvg={() => {
            if (document.items.length > 0) {
              setOpenSvgConfirmOpen(true);
              return;
            }
            pickAndImportSvg(session, "replace");
          }}
          document={renderDocument}
          selectedIds={selectedIds}
          selectionBounds={selection.selectionBounds}
          rotationPivot={selection.rotationPivot}
          marqueeBounds={marquee.marqueeBounds}
          moveGuides={move.moveGuides}
          onDocumentPointerDown={selection.handleDocumentPointerDown}
          onResizeStart={resize.handleResizeStart}
          onResizeMove={resize.handleResizeMove}
          onResizeEnd={resize.handleResizeEnd}
          onResizeCancel={resize.handleResizeCancel}
          onMarqueeStart={marquee.handleMarqueeStart}
          onMarqueeMove={marquee.handleMarqueeMove}
          onMarqueeEnd={marquee.handleMarqueeEnd}
          onMarqueeCancel={marquee.handleMarqueeCancel}
          onMoveStart={move.handleMoveStart}
          onMoveMove={move.handleMoveMove}
          onMoveEnd={move.handleMoveEnd}
          onMoveCancel={move.handleMoveCancel}
          transformMode={transformMode}
          onRotateStart={rotate.handleRotateStart}
          onRotateMove={rotate.handleRotateMove}
          onRotateEnd={rotate.handleRotateEnd}
          onRotateCancel={rotate.handleRotateCancel}
          activeToolId={activeToolId}
          onActiveToolChange={handleActiveToolChange}
          onDrawStart={draw.handleDrawStart}
          onDrawMove={draw.handleDrawMove}
          onDrawEnd={draw.handleDrawEnd}
          onDrawCancel={draw.handleDrawCancel}
          onTextPlace={text.handleTextPlace}
          onTextCreateStart={text.handleTextCreateStart}
          onTextEditAt={text.handleTextEditAt}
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
          onDuplicate={handleDuplicateSelection}
          onDelete={handleDeleteSelection}
          onClear={handleClearPage}
        />
      )}
      {/* E-41-F-1 drawers: the same components, mounted only while open. */}
      <WorkspaceDrawers
        session={session}
        onDuplicate={handleDuplicateSelection}
        onDelete={handleDeleteSelection}
        onClear={handleClearPage}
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
          pickAndImportSvg(session, "replace");
        }}
      />
    </section>
  );
};

export default SketchWorkspace;
