"use client";
import { useSyncExternalStore, useRef, useEffect, useState } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "./layers/SketchLayers";
import SketchCanvas from "./canvas/render/SketchCanvas";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "./canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import type {
  SketchDocument,
  Point,
  Rect,
} from "@/modules/dashboard/sketch/domain/documents";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import { getSelectionGeometryBounds } from "../domain/transform";
import { resolveSketchGeometryBounds } from "../domain/transform/sketchBoundsResolver";
import type { ResizeHandle } from "@/modules/dashboard/sketch/application/interactions/resize/resizeHandle";
import {
  createCornerResizePointerController,
  type ResizePointerModifiers,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { resolveHistoryShortcut } from "./history/historyShortcuts";
import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";
import { completeMarqueeSelection } from "@/modules/dashboard/sketch/application/interactions/marquee/completeMarqueeSelection";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import {
  createMoveSelectionPointerController,
  resolveMoveSelectionIds,
} from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import {
  getNextSelectionTransformMode,
  type SelectionTransformMode,
} from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { createRotationPointerController } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPointer";
import { calculateRotation } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationGeometry";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";
import { createToolRegistry } from "@/modules/dashboard/sketch/registry/createToolRegistry";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";

export type SketchTransformPreview = {
  document: SketchDocument;

  // Positive = counterclockwise.
  // This is relative to the start of the current drag.
  rotationDeltaDegrees: number;
};

interface SketchWorkspaceProps {
  session: SketchSession;
  onPreviewChange?: (preview: SketchTransformPreview | null) => void;
}

const SketchWorkspace = ({
  session,
  onPreviewChange,
}: SketchWorkspaceProps) => {
  // ---------------------------------------------------------------------------
  // Store subscriptions
  // ---------------------------------------------------------------------------
  const document = useSyncExternalStore(
    session.documentStore.subscribe,
    () => session.documentStore.getState().getDocument(),
    () => session.documentStore.getState().getDocument(),
  );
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
  // Controllers
  // ---------------------------------------------------------------------------
  const [resizeController] = useState(createCornerResizePointerController);
  const [marqueeController] = useState(createMarqueePointerController);
  const [moveController] = useState(createMoveSelectionPointerController);
  const [rotateController] = useState(createRotationPointerController);
  const [drawController] = useState(createShapeDrawPointerController);
  const [drawToolRegistry] = useState(() =>
    createToolRegistry([rectangleTool]),
  );

  // ---------------------------------------------------------------------------
  // Local UI state
  // ---------------------------------------------------------------------------
  const [previewDocument, setPreviewDocument] = useState<SketchDocument | null>(
    null,
  );
  const renderDocument = previewDocument ?? document;

  const [marqueeBounds, setMarqueeBounds] = useState<Rect | null>(null);
  const [transformMode, setTransformMode] =
    useState<SelectionTransformMode>("resize");

  // ---------------------------------------------------------------------------
  // Pointer interaction refs
  // ---------------------------------------------------------------------------
  const marqueePointerRef = useRef<{
    pointerId: number;
    shiftKey: boolean;
  } | null>(null);

  const movePointerRef = useRef<{
    pointerId: number;
    clickedId: string;
    selectedIdsBeforePointerDown: string[];
  } | null>(null);

  const rotatePointerRef = useRef<{
    pointerId: number;
    startPoint: Point;
    bounds: Rect;
    selectedIds: string[];
  } | null>(null);

  // ---------------------------------------------------------------------------
  // Derived selection bounds
  // ---------------------------------------------------------------------------
  const selectionBounds = (() => {
    if (selectedIds.length === 0) {
      return null;
    }

    const selectedItems = document.items.filter((item) =>
      selectedIds.includes(item.id),
    );

    if (selectedItems.length !== selectedIds.length) {
      return null;
    }

    const supportedTypes = new Set(["rectangle", "ellipse", "polygon", "star"]);

    if (
      selectedItems.some(
        (item) => !item.visible || !supportedTypes.has(item.type),
      )
    ) {
      return null;
    }
    return getSelectionGeometryBounds(
      renderDocument,
      selectedIds,
      resolveSketchGeometryBounds,
    );
  })();

  // ---------------------------------------------------------------------------
  // Selection handlers
  // ---------------------------------------------------------------------------
  const handleDocumentPointerDown = (point: Point, shiftKey: boolean) => {
    selectAtDocumentPoint(
      document,
      point,
      session.editorStore.getState(),
      shiftKey,
    );
    setTransformMode("resize");
  };

  // ---------------------------------------------------------------------------
  // Resize handlers
  // ---------------------------------------------------------------------------
  const handleResizeStart = (
    handle: ResizeHandle,
    pointerId: number,
  ): boolean => {
    if (
      moveController.isActive() ||
      marqueeController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }
    return resizeController.start(document, selectedIds, handle, pointerId);
  };

  const handleResizeMove = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const preview = resizeController.preview(pointerId, point, modifiers);

    if (!preview) return;

    setPreviewDocument(preview);

    onPreviewChange?.({
      document: preview,
      rotationDeltaDegrees: 0,
    });
  };

  const handleResizeEnd = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const change = resizeController.finish(pointerId, point, modifiers);
    setPreviewDocument(null);
    onPreviewChange?.(null);
    if (change) {
      session.documentStore.getState().applyChange(change);
    }
  };

  const handleResizeCancel = (pointerId: number) => {
    if (resizeController.cancel(pointerId)) {
      setPreviewDocument(null);
      onPreviewChange?.(null);
    }
  };

  // ---------------------------------------------------------------------------
  // Marquee handlers
  // ---------------------------------------------------------------------------
  const handleMarqueeStart = (
    point: Point,
    pointerId: number,
    shiftKey: boolean,
    altKey: boolean,
  ): boolean => {
    if (
      resizeController.isActive() ||
      moveController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }

    const started = marqueeController.start(
      document,
      point,
      pointerId,
      shiftKey,
      altKey,
    );

    if (started) {
      marqueePointerRef.current = {
        pointerId,
        shiftKey,
      };
    }

    return started;
  };

  const handleMarqueeMove = (pointerId: number, point: Point) => {
    if (marqueePointerRef.current?.pointerId !== pointerId) {
      return;
    }

    setMarqueeBounds(marqueeController.move(pointerId, point));
  };

  const handleMarqueeEnd = (pointerId: number, point: Point) => {
    const active = marqueePointerRef.current;

    if (!active || active.pointerId !== pointerId) {
      return;
    }

    const result = marqueeController.finish(pointerId, point);

    marqueePointerRef.current = null;
    setMarqueeBounds(null);

    completeMarqueeSelection(
      result,
      active.shiftKey,
      session.editorStore.getState(),
    );
    setTransformMode("resize");
  };

  const handleMarqueeCancel = (pointerId: number) => {
    if (!marqueeController.cancel(pointerId)) {
      return;
    }

    marqueePointerRef.current = null;
    setMarqueeBounds(null);
  };

  // ---------------------------------------------------------------------------
  // Move handlers
  // ---------------------------------------------------------------------------
  const handleMoveStart = (point: Point, pointerId: number): boolean => {
    if (resizeController.isActive() || marqueeController.isActive()) {
      return false;
    }

    const hit = hitTestDocument(document, point);

    if (!hit) return false;

    const editor = session.editorStore.getState();

    const ids = resolveMoveSelectionIds(hit.id, editor.selectedIds);

    const started = moveController.start(document, ids, point, pointerId);

    if (!started) return false;

    movePointerRef.current = {
      pointerId,
      clickedId: hit.id,
      selectedIdsBeforePointerDown: [...editor.selectedIds],
    };

    // If a new object was clicked,
    // select it before dragging.
    if (!editor.selectedIds.includes(hit.id)) {
      editor.selectItems([hit.id], "replace");
    }

    return true;
  };

  const handleMoveMove = (pointerId: number, point: Point) => {
    const preview = moveController.preview(pointerId, point);

    if (preview) {
      setPreviewDocument(preview);
    }
  };

  const handleMoveEnd = (pointerId: number, point: Point) => {
    const active = movePointerRef.current;

    if (!active || active.pointerId !== pointerId) {
      return;
    }

    const result = moveController.finish(pointerId, point);

    movePointerRef.current = null;
    setPreviewDocument(null);

    if (!result) return;

    if (result.didDrag) {
      // Drag does not toggle Resize / Rotate.
      if (result.change) {
        session.documentStore.getState().applyChange(result.change);
      }
      return;
    }

    // PointerUp without movement = click.
    setTransformMode((currentMode) =>
      getNextSelectionTransformMode({
        currentMode,
        selectedIdsBeforePointerDown: active.selectedIdsBeforePointerDown,
        clickedId: active.clickedId,
        shiftKey: false,
        didDrag: false,
      }),
    );

    const wasAlreadySelected = active.selectedIdsBeforePointerDown.includes(
      active.clickedId,
    );

    if (!wasAlreadySelected) {
      session.editorStore.getState().selectItems([active.clickedId], "replace");
    }
  };

  const handleMoveCancel = (pointerId: number) => {
    if (moveController.cancel(pointerId)) {
      movePointerRef.current = null;
      setPreviewDocument(null);
    }
  };

  // ---------------------------------------------------------------------------
  // Rotate handlers
  // ---------------------------------------------------------------------------
  const handleRotateStart = (point: Point, pointerId: number): boolean => {
    if (
      transformMode !== "rotate" ||
      resizeController.isActive() ||
      moveController.isActive() ||
      marqueeController.isActive()
    ) {
      return false;
    }

    const started = rotateController.start(
      document,
      selectedIds,
      point,
      pointerId,
    );

    if (!started) return false;

    rotatePointerRef.current = null;

    if (selectedIds.length > 1) {
      const bounds = getSelectionGeometryBounds(
        document,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      if (bounds) {
        rotatePointerRef.current = {
          pointerId,
          startPoint: { ...point },
          bounds: { ...bounds },
          selectedIds: [...selectedIds],
        };
      }
    }

    return true;
  };

  const handleRotateMove = (pointerId: number, point: Point) => {
    const preview = rotateController.preview(pointerId, point);

    if (!preview) return;

    setPreviewDocument(preview);

    const drag = rotatePointerRef.current;

    const svgDelta =
      drag?.pointerId === pointerId
        ? (calculateRotation(drag.bounds, drag.startPoint, point)
            ?.angleDegrees ?? 0)
        : 0;

    onPreviewChange?.({
      document: preview,
      rotationDeltaDegrees: -svgDelta,
    });
  };

  const handleRotateEnd = (pointerId: number, point: Point) => {
    if (!rotateController.isActive()) return;

    const drag = rotatePointerRef.current;

    const delta =
      drag?.pointerId === pointerId
        ? calculateRotation(drag.bounds, drag.startPoint, point)?.angleDegrees
        : undefined;

    const change = rotateController.finish(pointerId, point);

    rotatePointerRef.current = null;

    setPreviewDocument(null);
    onPreviewChange?.(null);

    if (!change) return;

    if (drag?.pointerId === pointerId) {
      rotatePointerRef.current = null;
    }

    if (!change) return;

    setPreviewDocument(null);

    const before = session.documentStore.getState().getDocument();

    session.documentStore.getState().applyChange(change);

    const after = session.documentStore.getState().getDocument();

    if (drag && delta !== undefined && delta !== null) {
      session.rotationState.recordRotation(
        before,
        after,
        drag.selectedIds,
        -delta,
      );
    }
  };

  const handleRotateCancel = (pointerId: number) => {
    if (rotateController.cancel(pointerId)) {
      setPreviewDocument(null);
      rotatePointerRef.current = null;
      onPreviewChange?.(null);
    }
  };
  // ---------------------------------------------------------------------------
  // Draw handlers
  // ---------------------------------------------------------------------------

  useEffect(() => {
    return () => {
      drawController.cancel();
    };
  }, [drawController]);
  const handleDrawStart = (point: Point, pointerId: number): boolean => {
    // Only Rectangle is enabled for drawing in 38-A.
    if (activeToolId !== "rectangle") {
      return false;
    }

    if (
      resizeController.isActive() ||
      moveController.isActive() ||
      marqueeController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }

    const tool = drawToolRegistry.get(activeToolId);

    if (!tool || tool.kind !== "create-item") {
      return false;
    }

    const started = drawController.start(
      document,
      tool,
      point,
      pointerId,
      crypto.randomUUID(),
    );

    if (!started) return false;

    // Drawing a new item starts a new selection.
    session.editorStore.getState().clearSelection();

    setTransformMode("resize");

    return true;
  };

  const handleDrawMove = (pointerId: number, point: Point) => {
    const preview = drawController.preview(pointerId, point);

    if (preview) {
      setPreviewDocument(preview);
    }
  };

  const handleDrawEnd = (pointerId: number, point: Point) => {
    const result = drawController.finish(pointerId, point);

    // Preview is never committed directly.
    setPreviewDocument(null);

    if (!result) return;

    session.documentStore.getState().applyChange(result.change);

    session.editorStore.getState().selectItems([result.itemId], "replace");
  };

  const handleDrawCancel = (pointerId: number) => {
    if (!drawController.cancel(pointerId)) {
      return;
    }

    setPreviewDocument(null);
  };

  // ---------------------------------------------------------------------------
  // Keyboard effects (Escape cancel + undo/redo)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      let cancelled = false;

      if (resizeController.isActive()) {
        resizeController.cancel();
        cancelled = true;
      }

      if (rotateController.isActive()) {
        rotateController.cancel();
        rotatePointerRef.current = null;
        cancelled = true;
      }

      if (cancelled) {
        setPreviewDocument(null);
        onPreviewChange?.(null);
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [resizeController, rotateController, onPreviewChange]);

  useEffect(() => {
    const handleHistoryKeyDown = (event: KeyboardEvent) => {
      // Do not interrupt an active resize drag.
      if (resizeController.isActive() || rotateController.isActive()) {
        return;
      }

      const target = event.target;

      // Keep native text editing shortcuts working.
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            "input, textarea, select, " +
              '[contenteditable="true"], ' +
              '[contenteditable=""], ' +
              '[role="textbox"]',
          ))
      ) {
        return;
      }

      if (event.key === "Escape" && marqueeController.isActive()) {
        marqueeController.cancel();
        marqueePointerRef.current = null;
        setMarqueeBounds(null);
        event.preventDefault();
      }

      if (event.key === "Escape" && moveController.isActive()) {
        moveController.cancel();
        movePointerRef.current = null;
        setPreviewDocument(null);
        event.preventDefault();
      }

      const action = resolveHistoryShortcut(event);

      if (!action) {
        return;
      }

      event.preventDefault();

      const documentState = session.documentStore.getState();

      if (action === "undo") {
        documentState.undo();
      } else {
        documentState.redo();
      }
    };

    window.addEventListener("keydown", handleHistoryKeyDown);

    return () => {
      window.removeEventListener("keydown", handleHistoryKeyDown);
    };
  }, [
    session,
    resizeController,
    marqueeController,
    moveController,
    rotateController,
  ]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  return (
    <section
      dir="rtl"
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {/* پنل تنظیمات - سمت راست */}
      <SketchColorPalette session={session} colors={COLORS} />
      <SketchSettings session={session} /> {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <SketchCanvas
          document={renderDocument}
          selectionBounds={selectionBounds}
          marqueeBounds={marqueeBounds}
          onDocumentPointerDown={handleDocumentPointerDown}
          onResizeStart={handleResizeStart}
          onResizeMove={handleResizeMove}
          onResizeEnd={handleResizeEnd}
          onResizeCancel={handleResizeCancel}
          onMarqueeStart={handleMarqueeStart}
          onMarqueeMove={handleMarqueeMove}
          onMarqueeEnd={handleMarqueeEnd}
          onMarqueeCancel={handleMarqueeCancel}
          onMoveStart={handleMoveStart}
          onMoveMove={handleMoveMove}
          onMoveEnd={handleMoveEnd}
          onMoveCancel={handleMoveCancel}
          transformMode={transformMode}
          onRotateStart={handleRotateStart}
          onRotateMove={handleRotateMove}
          onRotateEnd={handleRotateEnd}
          onRotateCancel={handleRotateCancel}
          activeToolId={activeToolId}
          onDrawStart={handleDrawStart}
          onDrawMove={handleDrawMove}
          onDrawEnd={handleDrawEnd}
          onDrawCancel={handleDrawCancel}
        />
      </div>
      {/* پنل لایه‌ها - سمت چپ */}
      <SketchLayers session={session} />
    </section>
  );
};

export default SketchWorkspace;
