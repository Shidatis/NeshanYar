import { useRef, useState } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";
import type { ViewportState } from "@/modules/dashboard/sketch/application/viewport/viewport";
import type { SelectionTransformMode } from "@/modules/dashboard/sketch/application/interactions/rotation/selectionTransformMode";
import { completeMarqueeSelection } from "@/modules/dashboard/sketch/application/interactions/marquee/completeMarqueeSelection";
// TEMPORARY 39-B-2 bridge: finish-error cleanup (removable with the router).
import { runFinishWithCleanup } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnershipBridge";
import { clickThresholdInDocumentUnits } from "../utils/workspacePointerThreshold";
import type { WorkspaceControllers } from "../utils/workspaceControllers";

/** Marquee selection gesture: start, live bounds, selection result, cancel. */
export function useWorkspaceMarquee({
  session,
  viewport,
  controllers: {
    resize: resizeController,
    move: moveController,
    marquee: marqueeController,
    rotate: rotateController,
  },
  setTransformMode,
}: {
  session: SketchSession;
  viewport: Readonly<ViewportState>;
  controllers: WorkspaceControllers;
  setTransformMode: (mode: SelectionTransformMode) => void;
}) {
  const [marqueeBounds, setMarqueeBounds] = useState<Rect | null>(null);
  const marqueePointerRef = useRef<{
    pointerId: number;
    shiftKey: boolean;
  } | null>(null);

  const handleMarqueeStart = (
    point: Point,
    pointerId: number,
    shiftKey: boolean,
    altKey: boolean,
    documentUnitsPerCssPixel?: number,
  ): boolean => {
    if (
      resizeController.isActive() ||
      moveController.isActive() ||
      rotateController.isActive()
    ) {
      return false;
    }

    const started = marqueeController.start(
      // Fresh: a text commit in the same press may have just changed it.
      session.documentStore.getState().getDocument(),
      point,
      pointerId,
      shiftKey,
      altKey,
      // Stage 40-B: 4 CSS px at any zoom (was 4 document units).
      documentUnitsPerCssPixel !== undefined
        ? {
            dragThreshold: clickThresholdInDocumentUnits(
              documentUnitsPerCssPixel,
            ).threshold,
            zoom: viewport.zoom,
          }
        : { zoom: viewport.zoom },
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

    const result = runFinishWithCleanup(
      () => marqueeController.finish(pointerId, point),
      [
        () => marqueeController.cancel(pointerId),
        () => {
          marqueePointerRef.current = null;
        },
        () => setMarqueeBounds(null),
      ],
    );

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

  return {
    marqueeBounds,
    handleMarqueeStart,
    handleMarqueeMove,
    handleMarqueeEnd,
    handleMarqueeCancel,
  };
}
