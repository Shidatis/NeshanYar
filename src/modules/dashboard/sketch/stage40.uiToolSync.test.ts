import { describe, expect, it } from "vitest";
import {
  CANVAS_INTERACTION_IDLE_TAB_ID,
  resolveCanvasInteractionSelectedKey,
  resolveCanvasInteractionTabValue,
  shouldApplyCanvasToolbarToolChange,
  wouldSpuriousSelectRevertDrawTool,
} from "@/modules/dashboard/sketch/workspace/canvas/chrome/SketchCanvasToolbar";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { createShapeDrawToolRegistry } from "@/modules/dashboard/sketch/tools/shapeDrawTools";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";
import { createGestureOwnership } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnership";
import { routeCanvasPointerDown } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureStartRouter";
import { isShapeDrawToolId } from "@/modules/dashboard/sketch/tools/shapeDrawTools";

function emptyDoc(): SketchDocument {
  return {
    id: "ui-fix",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "UI Fix",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [],
  };
}

describe("plain Tab interaction bar (Stage 40-fix)", () => {
  it("draw tools → no tab selected; select/hand match activeToolId", () => {
    expect(resolveCanvasInteractionTabValue("rectangle")).toBeNull();
    expect(resolveCanvasInteractionTabValue("circle")).toBeNull();
    expect(resolveCanvasInteractionTabValue("text")).toBeNull();
    expect(resolveCanvasInteractionTabValue("select")).toBe("select");
    expect(resolveCanvasInteractionTabValue("hand")).toBe("hand");
    expect(resolveCanvasInteractionSelectedKey("rectangle")).toBe(
      CANVAS_INTERACTION_IDLE_TAB_ID,
    );
    expect(resolveCanvasInteractionSelectedKey("select")).toBe("select");
  });

  it("only select/hand apply as tool changes", () => {
    expect(shouldApplyCanvasToolbarToolChange({ selectedKey: "ruler" })).toBe(
      false,
    );
    expect(shouldApplyCanvasToolbarToolChange({ selectedKey: "svg" })).toBe(
      false,
    );
    expect(shouldApplyCanvasToolbarToolChange({ selectedKey: "select" })).toBe(
      true,
    );
    expect(shouldApplyCanvasToolbarToolChange({ selectedKey: "hand" })).toBe(
      true,
    );
  });
});

describe("forced select-revert (fail-before / pass-after)", () => {
  it("FAIL-BEFORE: RTabs/Aria onSelectChange echo of select reverts draw tool", () => {
    expect(
      wouldSpuriousSelectRevertDrawTool({
        activeToolId: "rectangle",
        forwardedKey: "select",
        applySpuriousSelect: true,
      }),
    ).toBe(true);
  });

  it("PASS-AFTER: plain Tab onPress-only path does not apply Aria select echo", () => {
    expect(
      wouldSpuriousSelectRevertDrawTool({
        activeToolId: "rectangle",
        forwardedKey: "select",
        applySpuriousSelect: false,
      }),
    ).toBe(false);
  });

  it("simulates store: rectangle sticks when echo not applied; user onPress can select", () => {
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool("rectangle");
    expect(session.editorStore.getState().activeToolId).toBe("rectangle");
    expect(resolveCanvasInteractionTabValue("rectangle")).toBeNull();

    // Aria empty-selection echo (old RTabs path) — must NOT apply after fix:
    if (
      wouldSpuriousSelectRevertDrawTool({
        activeToolId: session.editorStore.getState().activeToolId,
        forwardedKey: "select",
        applySpuriousSelect: false,
      })
    ) {
      session.editorStore.getState().setActiveTool("select");
    }
    expect(session.editorStore.getState().activeToolId).toBe("rectangle");

    // Real Tab onPress on Select:
    if (shouldApplyCanvasToolbarToolChange({ selectedKey: "select" })) {
      session.editorStore.getState().setActiveTool("select");
    }
    expect(session.editorStore.getState().activeToolId).toBe("select");
  });
});

describe("UI draw path after tool stays active (six shapes)", () => {
  const registry = createShapeDrawToolRegistry();
  const shapes = [
    "rectangle",
    "circle",
    "ellipse",
    "triangle",
    "pentagon",
    "star",
  ] as const;

  it.each(shapes)(
    "click %s (store) → pointer route draw → document item → select",
    (toolId) => {
      const session = createSketchSession(emptyDoc());
      session.editorStore.getState().setActiveTool(toolId);
      expect(session.editorStore.getState().activeToolId).toBe(toolId);
      expect(isShapeDrawToolId(toolId)).toBe(true);
      expect(resolveCanvasInteractionTabValue(toolId)).toBeNull();

      // Spurious select echo must not revert (plain Tab onPress-only)
      expect(
        wouldSpuriousSelectRevertDrawTool({
          activeToolId: toolId,
          forwardedKey: "select",
          applySpuriousSelect: false,
        }),
      ).toBe(false);

      const tool = registry.get(toolId);
      if (!tool || tool.kind !== "create-item") throw new Error("tool");
      const ownership = createGestureOwnership();
      const controller = createShapeDrawPointerController();

      const routed = routeCanvasPointerDown({
        ownership,
        pointerId: 1,
        activeToolId: session.editorStore.getState().activeToolId,
        isShapeDrawTool: isShapeDrawToolId(
          session.editorStore.getState().activeToolId,
        ),
        shiftKey: false,
        startDraw: () =>
          controller.start(
            session.documentStore.getState().getDocument(),
            tool,
            { x: 40, y: 50 },
            1,
            `item-${toolId}`,
          ) === true,
        startMarquee: () => false,
        startMove: () => false,
        selectClick: () => {
          throw new Error("selection must not run for draw tools");
        },
        cancel: () => {},
      });
      expect(routed).toEqual({ type: "started", kind: "draw", pointerId: 1 });

      const result = controller.finish(1, { x: 200, y: 180 });
      expect(result).not.toBeNull();
      ownership.release("draw", 1);
      session.documentStore.getState().applyChange(result!.change);
      session.editorStore.getState().selectItems([result!.itemId], "replace");
      session.editorStore.getState().setActiveTool("select");

      expect(session.documentStore.getState().getDocument().items).toHaveLength(
        1,
      );
      expect(session.editorStore.getState().selectedIds).toEqual([
        result!.itemId,
      ]);
      expect(session.editorStore.getState().activeToolId).toBe("select");
      expect(session.documentStore.getState().canUndo()).toBe(true);
    },
  );
});
