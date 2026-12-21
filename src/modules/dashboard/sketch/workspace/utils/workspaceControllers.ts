import { createCornerResizePointerController } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";
import { createMoveSelectionPointerController } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import { createRotationPointerController } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPointer";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";

/**
 * The workspace gesture controllers, created once per workspace (lazy
 * useState). They are shared because every gesture checks that no other
 * one is active before starting.
 */
export function createWorkspaceControllers() {
  return {
    resize: createCornerResizePointerController(),
    marquee: createMarqueePointerController(),
    move: createMoveSelectionPointerController(),
    rotate: createRotationPointerController(),
    draw: createShapeDrawPointerController(),
  };
}

export type WorkspaceControllers = ReturnType<typeof createWorkspaceControllers>;
