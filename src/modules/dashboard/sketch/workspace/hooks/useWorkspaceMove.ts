import { alignMovingSelection } from "../../application/interactions/move/alignMovingSelection";
import type { Alignment } from "../../operations/align-selection/definition";
import type { SketchDocument } from "../../domain/documents";
import { createMoveAlignment, resolveMoveAlignment, type MoveGuide } from "../../application/interactions/move/moveAlignment";
import { selectionPath } from "../../domain/groups/groupTree";
import { useState, useRef, type Dispatch, type SetStateAction } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { Point } from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { resolveMoveSelectionIds } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import {
  getNextSelectionTransformMode,
  type SelectionTransformMode,
} from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { clickThresholdInDocumentUnits } from "../utils/workspacePointerThreshold";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/**
 * Move gesture: hit + start (selects a new object first), per-frame preview,
 * commit (one change) or click (Resize / Rotate toggle), cancel.
 */
export function useWorkspaceMove({
  session,
  viewport,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
  },
  preview: { previewFrames, setPreviewDocument, publishTransformPreview },
  setTransformMode,
}: {
  session: SketchSession;
  viewport: Readonly<ViewportState>;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
  setTransformMode: Dispatch<SetStateAction<SelectionTransformMode>>;
}) {
  const [moveGuides, setMoveGuides] = useState<MoveGuide[]>([]);
  const movePointerRef = useRef<{
    pointerId: number;
    start: Point;
    last: Point;
    resolved: Point;
    offset: Point;
    alignedAt: Point | null;
    document: SketchDocument;
    ids: string[];
    dragged: boolean;
    units: number;
    threshold: number;
    alignment: ReturnType<typeof createMoveAlignment>;
    clickedId: string | undefined;
    selectedIdsBeforePointerDown: string[];
  } | null>(null);

  const handleMoveStart = (
    point: Point,
    pointerId: number,
    documentUnitsPerCssPixel?: number,
    groupId?: string,
  ): boolean => {
    if (resizeController.isActive() || marqueeController.isActive()) {
      return false;
    }

    // Fresh: a text commit in the same press may have just changed it.
    const committed = session.documentStore.getState().getDocument();
    const hit = hitTestDocument(committed, point, viewport.zoom);

    const editor = session.editorStore.getState();
    const path = hit ? selectionPath(committed.items, hit.id) : [];
    const clickedId = path.find(id => editor.selectedIds.includes(id)) ?? path[0];
    // Reserve the selected frame for dragging. Resolve a plain click separately on release.
    const dragId = groupId && editor.selectedIds.includes(groupId) ? groupId : clickedId;
    if (!dragId) return false;
    const ids = resolveMoveSelectionIds(dragId, editor.selectedIds);

    const started = moveController.start(
      committed,
      ids,
      point,
      pointerId,
      clickThresholdInDocumentUnits(documentUnitsPerCssPixel).threshold,
    );

    if (!started) return false;

    movePointerRef.current = {
      pointerId,
      clickedId,
      selectedIdsBeforePointerDown: [...editor.selectedIds],
      start: point,
      last: point,
      resolved: point,
      offset: { x: 0, y: 0 },
      alignedAt: null,
      document: committed,
      ids,
      dragged: false,
      units: documentUnitsPerCssPixel ?? 1 / viewport.zoom,
      threshold: clickThresholdInDocumentUnits(documentUnitsPerCssPixel).threshold,
      alignment: createMoveAlignment(committed, ids, point),
    };

    // If a new object was clicked,
    // select it before dragging.
    if (!editor.selectedIds.includes(dragId)) {
      editor.selectItems([dragId], "replace");
    }

    return true;
  };

  const resolvePoint = (pointerId: number, point: Point) => {
    const active = movePointerRef.current;
    if (!active || active.pointerId !== pointerId) return point;
    active.last = point;
    if (active.alignedAt?.x === point.x && active.alignedAt?.y === point.y) return active.resolved;
    active.alignedAt = null;
    const raw = { x: point.x - active.start.x, y: point.y - active.start.y };
    if (Math.hypot(raw.x, raw.y) >= active.threshold) active.dragged = true;
    const delta = { x: raw.x + active.offset.x, y: raw.y + active.offset.y };
    if (!active.dragged) { setMoveGuides([]); return point; }
    const settings = session.editorStore.getState();
    if (!settings.objectSnapEnabled && !settings.alignmentGuidesEnabled) { setMoveGuides([]); active.resolved = { x: active.start.x + delta.x, y: active.start.y + delta.y }; return active.resolved; }
    const result = resolveMoveAlignment(active.alignment, delta, 6 * active.units, settings.objectSnapEnabled);
    setMoveGuides(settings.alignmentGuidesEnabled ? result.guides : []);
    active.resolved = { x: active.start.x + result.delta.x, y: active.start.y + result.delta.y };
    return active.resolved;
  };

  const handleMoveMove = (pointerId: number, point: Point) => {
    if (movePointerRef.current?.pointerId === pointerId) movePointerRef.current.last = point;
    previewFrames.schedule(() => {
      if (movePointerRef.current?.pointerId !== pointerId) return;
      const latest = movePointerRef.current.last;
      const preview = moveController.preview(pointerId, latest, resolvePoint(pointerId, latest));

      if (preview) {
        setPreviewDocument(preview);
        publishTransformPreview({ document: preview, rotationDeltaDegrees: 0 });
      }
    });
  };

  const handleMoveAlign = (mode: Alignment): boolean => {
    const active = movePointerRef.current;
    if (!active || mode === "page") return false;
    const point = active.last;
    const resolved = resolvePoint(active.pointerId, point);
    if (!active.dragged) return false;
    const delta = alignMovingSelection(active.document, active.ids, point,
      { x: resolved.x - active.start.x, y: resolved.y - active.start.y }, mode, viewport.zoom);
    if (!delta) return false;
    active.offset = { x: delta.x - (point.x - active.start.x), y: delta.y - (point.y - active.start.y) };
    active.resolved = { x: active.start.x + delta.x, y: active.start.y + delta.y };
    active.alignedAt = { ...point };
    setMoveGuides([]);
    const preview = moveController.preview(active.pointerId, point, active.resolved);
    if (preview) {
      setPreviewDocument(preview);
      publishTransformPreview({ document: preview, rotationDeltaDegrees: 0 });
    }
    return true;
  };

  const handleMoveEnd = (pointerId: number, point: Point) => {
    const active = movePointerRef.current;

    if (!active || active.pointerId !== pointerId) {
      return;
    }

    const result = runFinishWithCleanup(
      () => moveController.finish(pointerId, point, resolvePoint(pointerId, point)),
      [
        () => moveController.cancel(pointerId),
        () => {
          movePointerRef.current = null;
      setMoveGuides([]);
        },
        () => setPreviewDocument(null),
      ],
    );

    movePointerRef.current = null;
      setMoveGuides([]);
    setPreviewDocument(null);

    if (!result) return;

    if (result.didDrag) {
      // Drag does not toggle Resize / Rotate.
      if (result.change) {
        session.documentStore
          .getState()
          .applyChange(result.change, "اشکال جابه‌جا شدند");
      }
      return;
    }

    // PointerUp without movement = click.
    const clickedId = active.clickedId;
    if (!clickedId) {
      session.editorStore.getState().clearSelection();
      setTransformMode("resize");
      return;
    }
    setTransformMode((currentMode) =>
      getNextSelectionTransformMode({
        currentMode,
        selectedIdsBeforePointerDown: active.selectedIdsBeforePointerDown,
        clickedId,
        shiftKey: false,
        didDrag: false,
      }),
    );

    const wasAlreadySelected = active.selectedIdsBeforePointerDown.includes(
      clickedId,
    );

    if (!wasAlreadySelected) {
      session.editorStore.getState().selectItems([clickedId], "replace");
    }
  };

  const handleMoveCancel = (pointerId: number) => {
    if (moveController.cancel(pointerId)) {
      movePointerRef.current = null;
      setMoveGuides([]);
      setPreviewDocument(null);
    }
  };

  return { handleMoveAlign, moveGuides, handleMoveStart, handleMoveMove, handleMoveEnd, handleMoveCancel };
}
