"use client";
import { useSyncExternalStore } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import SketchLayers from "./layers/SketchLayers";
import SketchCanvas from "./canvas/SketchCanvas";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "./canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import type {
  SketchDocument,
  Point,
} from "@/modules/dashboard/sketch/domain/documents";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import { getSelectionGeometryBounds } from "../domain/transform";
import { resolveSketchGeometryBounds } from "../domain/transform/sketchBoundsResolver";
import { useEffect, useState } from "react";
import type { ResizeCornerHandle } from "@/modules/dashboard/sketch/operations/resize-selection";
import {
  createCornerResizePointerController,
  type ResizePointerModifiers,
} from "@/modules/dashboard/sketch/application/interactions/cornerResizePointer";
interface SketchWorkspaceProps {
  session: SketchSession;
}

const SketchWorkspace = ({ session }: SketchWorkspaceProps) => {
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
  const [resizeController] = useState(createCornerResizePointerController);
  const [previewDocument, setPreviewDocument] = useState<SketchDocument | null>(
    null,
  );
  const renderDocument = previewDocument ?? document;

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

  const handleDocumentPointerDown = (point: Point, shiftKey: boolean) => {
    selectAtDocumentPoint(
      document,
      point,
      session.editorStore.getState(),
      shiftKey,
    );
  };
  const handleResizeStart = (
    handle: ResizeCornerHandle,
    pointerId: number,
  ): boolean => {
    return resizeController.start(document, selectedIds, handle, pointerId);
  };
  const handleResizeMove = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const preview = resizeController.preview(pointerId, point, modifiers);
    if (preview) {
      setPreviewDocument(preview);
    }
  };
  const handleResizeEnd = (
    pointerId: number,
    point: Point,
    modifiers: ResizePointerModifiers,
  ) => {
    const change = resizeController.finish(pointerId, point, modifiers);
    setPreviewDocument(null);
    if (change) {
      session.documentStore.getState().applyChange(change);
    }
  };

  const handleResizeCancel = (pointerId: number) => {
    if (resizeController.cancel(pointerId)) {
      setPreviewDocument(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !resizeController.isActive()) {
        return;
      }

      resizeController.cancel();
      setPreviewDocument(null);
      event.preventDefault();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [resizeController]);

  return (
    <section
      dir="rtl"
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {/* پنل تنظیمات - سمت راست */}
      <SketchColorPalette colors={COLORS} />
      <SketchSettings /> {/* </aside> */}
      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <SketchCanvas
          document={renderDocument}
          selectionBounds={selectionBounds}
          onDocumentPointerDown={handleDocumentPointerDown}
          onResizeStart={handleResizeStart}
          onResizeMove={handleResizeMove}
          onResizeEnd={handleResizeEnd}
          onResizeCancel={handleResizeCancel}
        />
      </div>
      {/* پنل لایه‌ها - سمت چپ */}
      <SketchLayers />
    </section>
  );
};

export default SketchWorkspace;
