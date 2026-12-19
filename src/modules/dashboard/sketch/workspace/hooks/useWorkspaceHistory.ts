import { useEffect } from "react";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { resolveHistoryShortcut } from "@/modules/dashboard/sketch/workspace/history/historyShortcuts";
import type { WorkspaceControllers } from "../utils/workspaceControllers";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

/**
 * Undo / Redo keyboard shortcuts (window keydown, cleaned up on unmount).
 * Not during an owned Resize / Rotate drag, and never inside text editing
 * targets (native shortcuts keep working).
 */
export function useWorkspaceHistory(
  session: SketchSession,
  {
    resize: resizeController,
    marquee: marqueeController,
    move: moveController,
    rotate: rotateController,
  }: WorkspaceControllers,
  enabled = true,
) {
  const notifyPlanLock = useNotifyPlanLock();
  // 39-B-4: Escape gesture cancellation lives only in SketchCanvas's
  // central owner route (it calls the owner's onXCancel wrapper below).

  useEffect(() => {
    const handleHistoryKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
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

      const action = resolveHistoryShortcut(event);

      if (!action) {
        return;
      }

      if (!enabled) {
        event.preventDefault();
        notifyPlanLock?.("design");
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
    enabled,
    notifyPlanLock,
  ]);
}
