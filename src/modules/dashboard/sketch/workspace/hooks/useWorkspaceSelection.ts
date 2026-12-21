import { useSyncExternalStore, type Dispatch, type SetStateAction } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import type { TextEditSnapshot } from "@/modules/dashboard/sketch/application/interactions/text/textEditSession";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform";
import {
  isGeometryBoundsSupported,
  resolveSketchGeometryBounds,
} from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { getItemGeometryCenter } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import {
  getTextMetricsVersion,
  subscribeTextMetrics,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import type { WorkspacePreview } from "./useWorkspacePreview";

/**
 * Selection: click selection on the canvas and the derived overlay inputs
 * (selection geometry bounds and the independent rotation pivot).
 */
export function useWorkspaceSelection({
  session,
  document,
  selectedIds,
  viewport,
  textEdit,
  controllers: { rotate: rotateController },
  preview: { renderDocument, previewDocument },
  setTransformMode,
}: {
  session: SketchSession;
  document: SketchDocument;
  selectedIds: string[];
  viewport: Readonly<ViewportState>;
  textEdit: TextEditSnapshot | null;
  controllers: WorkspaceControllers;
  preview: WorkspacePreview;
  setTransformMode: Dispatch<SetStateAction<SelectionTransformMode>>;
}) {
  // Selection bounds of text depend on real font metrics (font loading).
  useSyncExternalStore(subscribeTextMetrics, getTextMetricsVersion, () => 0);

  const selectionBounds = (() => {
    // Stage 40-D: no transform handles while a text is being edited.
    if (selectedIds.length === 0 || textEdit) {
      return null;
    }

    const effectiveIds = getRenderableSelectionIds(
      renderDocument.items,
      selectedIds,
    );

    if (effectiveIds.length === 0) {
      return null;
    }

    const selectedItems = renderDocument.items.filter((item) =>
      effectiveIds.includes(item.id),
    );

    if (
      selectedItems.some(
        (item) => !item.visible || !isGeometryBoundsSupported(item),
      )
    ) {
      return null;
    }

    return getSelectionGeometryBounds(
      renderDocument,
      effectiveIds,
      resolveSketchGeometryBounds,
    );
  })();

  // T-151: the rotation pivot is an independent overlay input; it is never
  // the center of the live preview bbox.
  // - Rotate drag: the pivot captured at rotate start (fixed).
  // - Single item: its true geometric center (rotation-invariant).
  // - Multi: shared pivot kept across rotations; during a Move / Resize
  //   preview it follows the moved geometry (recomputed, as after commit).
  const rotationPivot: Point | null = (() => {
    if (!selectionBounds) return null;

    if (rotateController.isActive()) {
      return rotateController.getPivot();
    }

    if (selectedIds.length === 1) {
      const item = renderDocument.items.find(
        (candidate) => candidate.id === selectedIds[0],
      );

      if (item?.type === "group") {
        return session.pivotState.getPivot(renderDocument, selectedIds);
      }

      return item ? getItemGeometryCenter(item) : null;
    }

    if (previewDocument) {
      return {
        x: selectionBounds.x + selectionBounds.width / 2,
        y: selectionBounds.y + selectionBounds.height / 2,
      };
    }

    return session.pivotState.getPivot(document, selectedIds);
  })();

  const handleDocumentPointerDown = (
    point: Point,
    shiftKey: boolean,
    deepSelect = false,
    cycle = false,
  ) => {
    selectAtDocumentPoint(
      // Fresh: a text commit in the same press may have just changed it.
      session.documentStore.getState().getDocument(),
      point,
      session.editorStore.getState(),
      shiftKey,
      viewport.zoom,
      deepSelect,
      cycle,
    );
    setTransformMode("resize");
  };

  return { selectionBounds, rotationPivot, handleDocumentPointerDown };
}
