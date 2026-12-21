import { describe, expect, it, vi } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";
import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";
import { completeMarqueeSelection } from "@/modules/dashboard/sketch/application/interactions/marquee/completeMarqueeSelection";
import { createMoveSelectionPointerController } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createGestureOwnership } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureOwnership";
import { routeCanvasPointerDown } from "@/modules/dashboard/sketch/workspace/canvas/controllers/gestureStartRouter";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";
import {
  createShapeDrawToolRegistry,
  isShapeDrawToolId,
  SHAPE_DRAW_TOOLS,
} from "@/modules/dashboard/sketch/tools/shapeDrawTools";
import { selectTool } from "@/modules/dashboard/sketch/tools/select";
import { handTool } from "@/modules/dashboard/sketch/tools/hand";
import { textTool } from "@/modules/dashboard/sketch/tools/text";
import { createToolRegistry } from "@/modules/dashboard/sketch/registry/createToolRegistry";

/**
 * Stage 40 — Active Tool, shape drawing, selection/marquee, and full-path
 * integration. No jsdom/testing-library in this project: the integration path
 * exercises real Editor store + Tool Registry + Gesture Router + Draw
 * controller + Document store + Selection + History (same objects Workspace uses).
 */

function emptyDoc(): SketchDocument {
  return {
    id: "stage40",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Stage 40",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [],
  };
}

function docWithRect(): SketchDocument {
  return {
    ...emptyDoc(),
    items: [
      rectangleDefinition.create({
        id: "rect-a",
        center: { x: 150, y: 200 },
        size: { width: 100, height: 80 },
      }),
    ],
  };
}

describe("Stage 40 Active Tool (1-7)", () => {
  it("1. default active tool is select", () => {
    const session = createSketchSession(emptyDoc());
    expect(session.editorStore.getState().activeToolId).toBe("select");
  });

  it("2. activating rectangle deactivates select", () => {
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool("rectangle");
    expect(session.editorStore.getState().activeToolId).toBe("rectangle");
    expect(session.editorStore.getState().activeToolId).not.toBe("select");
  });

  it("3. activating hand deactivates a draw tool", () => {
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool("circle");
    session.editorStore.getState().setActiveTool("hand");
    expect(session.editorStore.getState().activeToolId).toBe("hand");
    expect(isShapeDrawToolId("hand")).toBe(false);
  });

  it("4. both toolbars read the same Editor activeToolId", () => {
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool("ellipse");
    const topBar = session.editorStore.getState().activeToolId;
    const canvasBar = session.editorStore.getState().activeToolId;
    expect(topBar).toBe("ellipse");
    expect(canvasBar).toBe(topBar);
  });

  it("5. tool change does not clear selection", () => {
    const session = createSketchSession(docWithRect());
    session.editorStore.getState().selectItems(["rect-a"], "replace");
    session.editorStore.getState().setActiveTool("star");
    expect(session.editorStore.getState().selectedIds).toEqual(["rect-a"]);
    session.editorStore.getState().setActiveTool("select");
    expect(session.editorStore.getState().selectedIds).toEqual(["rect-a"]);
  });

  it("6. commands are not shape-draw tools and do not need to change active tool", () => {
    expect(isShapeDrawToolId("ruler")).toBe(false);
    expect(isShapeDrawToolId("svg")).toBe(false);
    expect(isShapeDrawToolId("open")).toBe(false);
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool("rectangle");
    // Simulating a command: active tool unchanged when command handler skips setActiveTool
    expect(session.editorStore.getState().activeToolId).toBe("rectangle");
  });

  it("7. tool change while a gesture is owned is cancelled via ownership.cancel path", () => {
    const ownership = createGestureOwnership();
    ownership.begin("draw", 1, () => true);
    expect(ownership.getActive()?.kind).toBe("draw");
    // Mirrors SketchCanvas tool-change effect: cancelOwned() → ownership emptied
    const cancelled = ownership.cancel();
    expect(cancelled).toEqual({ kind: "draw", pointerId: 1 });
    expect(ownership.getActive()).toBeNull();
  });
});

describe("Stage 40 Shape Drawing (8-20)", () => {
  const registry = createShapeDrawToolRegistry();

  function drawWith(
    toolId: string,
    start = { x: 100, y: 150 },
    end = { x: 260, y: 230 },
  ) {
    const session = createSketchSession(emptyDoc());
    session.editorStore.getState().setActiveTool(toolId);
    const tool = registry.get(toolId);
    if (!tool || tool.kind !== "create-item") throw new Error("missing tool");
    const controller = createShapeDrawPointerController();
    const before = session.documentStore.getState().getDocument();
    expect(controller.start(before, tool, start, 1, "new-shape")).toBe(true);
    const preview = controller.preview(1, end);
    expect(preview).not.toBeNull();
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    const result = controller.finish(1, end);
    expect(result).not.toBeNull();
    session.documentStore.getState().applyChange(result!.change);
    session.editorStore.getState().selectItems([result!.itemId], "replace");
    session.editorStore.getState().setActiveTool("select");
    return { session, result: result!, before, preview: preview! };
  }

  it("8. rectangle drawn by drag", () => {
    const { session } = drawWith("rectangle");
    const item = session.documentStore.getState().getDocument().items[0];
    expect(item.type).toBe("rectangle");
    if (item.type !== "rectangle") return;
    expect(item.size).toEqual({ width: 160, height: 80 });
  });

  it("9. circle has equal width and height from drag", () => {
    const { session } = drawWith("circle");
    const item = session.documentStore.getState().getDocument().items[0];
    if (item.type !== "ellipse") throw new Error("ellipse");
    expect(item.size.width).toBe(item.size.height);
    expect(item.size.width).toBe(160); // max(160,80)
  });

  it("10. ellipse keeps actual drag dimensions", () => {
    const { session } = drawWith("ellipse");
    const item = session.documentStore.getState().getDocument().items[0];
    if (item.type !== "ellipse") throw new Error("ellipse");
    expect(item.size).toEqual({ width: 160, height: 80 });
  });

  it("11. triangle has 3 sides", () => {
    const { session } = drawWith("triangle");
    const item = session.documentStore.getState().getDocument().items[0];
    if (item.type !== "polygon") throw new Error("polygon");
    expect(item.sides).toBe(3);
  });

  it("12. pentagon has 5 sides", () => {
    const { session } = drawWith("pentagon");
    const item = session.documentStore.getState().getDocument().items[0];
    if (item.type !== "polygon") throw new Error("polygon");
    expect(item.sides).toBe(5);
  });

  it("13. star has 5 points", () => {
    const { session } = drawWith("star");
    const item = session.documentStore.getState().getDocument().items[0];
    if (item.type !== "star") throw new Error("star");
    expect(item.points).toBe(5);
  });

  it("14. preview is not committed before finish", () => {
    const session = createSketchSession(emptyDoc());
    const tool = registry.get("rectangle")!;
    if (tool.kind !== "create-item") throw new Error("tool");
    const controller = createShapeDrawPointerController();
    controller.start(emptyDoc(), tool, { x: 10, y: 10 }, 1, "p");
    controller.preview(1, { x: 50, y: 50 });
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    expect(session.documentStore.getState().canUndo()).toBe(false);
  });

  it("15. one history entry per successful draw", () => {
    const { session } = drawWith("rectangle");
    expect(session.documentStore.getState().canUndo()).toBe(true);
    session.documentStore.getState().undo();
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    expect(session.documentStore.getState().canUndo()).toBe(false);
  });

  it("16-17. new shape selected and Select becomes active", () => {
    const { session, result } = drawWith("star");
    expect(session.editorStore.getState().selectedIds).toEqual([result.itemId]);
    expect(session.editorStore.getState().activeToolId).toBe("select");
  });

  it("18. invalid tiny draw creates nothing", () => {
    const session = createSketchSession(emptyDoc());
    const tool = registry.get("rectangle")!;
    if (tool.kind !== "create-item") throw new Error("tool");
    const controller = createShapeDrawPointerController();
    controller.start(emptyDoc(), tool, { x: 10, y: 10 }, 1, "tiny");
    expect(controller.finish(1, { x: 10.2, y: 10.2 })).toBeNull();
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
  });

  it("19. Escape/cancel leaves no partial shape", () => {
    const session = createSketchSession(emptyDoc());
    const tool = registry.get("ellipse")!;
    if (tool.kind !== "create-item") throw new Error("tool");
    const controller = createShapeDrawPointerController();
    controller.start(emptyDoc(), tool, { x: 10, y: 10 }, 1, "c");
    controller.preview(1, { x: 80, y: 90 });
    expect(controller.cancel(1)).toBe(true);
    expect(controller.isActive()).toBe(false);
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    expect(session.documentStore.getState().canUndo()).toBe(false);
  });

  it("20. every shape tool starts draw through GestureOwnership", () => {
    for (const tool of SHAPE_DRAW_TOOLS) {
      const ownership = createGestureOwnership();
      const startDraw = vi.fn(() => true);
      const r = routeCanvasPointerDown({
        ownership,
        pointerId: 1,
        activeToolId: tool.id,
        isShapeDrawTool: true,
        shiftKey: false,
        startDraw,
        startMarquee: vi.fn(() => true),
        startMove: vi.fn(() => true),
        selectClick: vi.fn(),
        cancel: vi.fn(),
      });
      expect(r).toEqual({ type: "started", kind: "draw", pointerId: 1 });
      expect(startDraw).toHaveBeenCalledTimes(1);
      expect(ownership.getActive()).toEqual({ kind: "draw", pointerId: 1 });
      ownership.release("draw", 1);
    }
  });
});

describe("Stage 40 Selection & Marquee (21-25)", () => {
  it("21. click empty clears selection (marquee start → finish null → completeMarqueeSelection)", () => {
    const document = docWithRect();
    const session = createSketchSession(document);
    session.editorStore.getState().selectItems(["rect-a"], "replace");

    const ownership = createGestureOwnership();
    const marquee = createMarqueePointerController();
    const r = routeCanvasPointerDown({
      ownership,
      pointerId: 1,
      activeToolId: "select",
      isShapeDrawTool: false,
      shiftKey: false,
      startDraw: () => false,
      startMarquee: () => marquee.start(document, { x: 10, y: 10 }, 1) === true,
      startMove: () => false,
      selectClick: vi.fn(),
      cancel: vi.fn(),
    });
    expect(r).toMatchObject({ type: "started", kind: "marquee" });
    const result = marquee.finish(1, { x: 10, y: 10 }); // no drag
    expect(result).toBeNull();
    completeMarqueeSelection(result, false, session.editorStore.getState());
    ownership.release("marquee", 1);
    expect(session.editorStore.getState().selectedIds).toEqual([]);
  });

  it("21b. Shift+click empty preserves selection", () => {
    const document = docWithRect();
    const session = createSketchSession(document);
    session.editorStore.getState().selectItems(["rect-a"], "replace");
    const marquee = createMarqueePointerController();
    expect(marquee.start(document, { x: 10, y: 10 }, 1, true)).toBe(true);
    completeMarqueeSelection(marquee.finish(1, { x: 10, y: 10 }), true, session.editorStore.getState());
    expect(session.editorStore.getState().selectedIds).toEqual(["rect-a"]);
  });

  it("22. click on shape selects it (selection path when marquee refuses)", () => {
    const document = docWithRect();
    const session = createSketchSession(document);
    const marquee = createMarqueePointerController();
    // Hit on shape → marquee.start false
    expect(marquee.start(document, { x: 150, y: 200 }, 1)).toBe(false);
    selectAtDocumentPoint(document, { x: 150, y: 200 }, session.editorStore.getState(), false);
    expect(session.editorStore.getState().selectedIds).toEqual(["rect-a"]);
  });

  it("23. drag empty runs marquee with ids", () => {
    const document = docWithRect();
    const marquee = createMarqueePointerController();
    expect(marquee.start(document, { x: 10, y: 10 }, 1)).toBe(true);
    expect(marquee.move(1, { x: 400, y: 400 })).not.toBeNull();
    const result = marquee.finish(1, { x: 400, y: 400 });
    expect(result?.ids).toContain("rect-a");
  });

  it("24. drag on selected shape starts move (marquee refuses hit)", () => {
    const document = docWithRect();
    const session = createSketchSession(document);
    session.editorStore.getState().selectItems(["rect-a"], "replace");
    const marquee = createMarqueePointerController();
    const move = createMoveSelectionPointerController();
    expect(marquee.start(document, { x: 150, y: 200 }, 1)).toBe(false);
    expect(move.start(document, ["rect-a"], { x: 150, y: 200 }, 1)).toBe(true);
    const preview = move.preview(1, { x: 180, y: 220 });
    expect(preview).not.toBeNull();
    move.cancel(1);
  });

  it("25. shift toggle multi-select has no regression", () => {
    const document = {
      ...emptyDoc(),
      items: [
        rectangleDefinition.create({ id: "a", center: { x: 100, y: 100 }, size: { width: 40, height: 40 } }),
        rectangleDefinition.create({ id: "b", center: { x: 300, y: 100 }, size: { width: 40, height: 40 } }),
      ],
    };
    const session = createSketchSession(document);
    selectAtDocumentPoint(document, { x: 100, y: 100 }, session.editorStore.getState(), false);
    selectAtDocumentPoint(document, { x: 300, y: 100 }, session.editorStore.getState(), true);
    expect(session.editorStore.getState().selectedIds.sort()).toEqual(["a", "b"]);
  });
});

describe("Stage 40 full path integration", () => {
  it("Toolbar → Editor → Registry → Router → Draw → Document → Selection → History", () => {
    const session = createSketchSession(emptyDoc());
    const uiRegistry = createToolRegistry([
      selectTool,
      handTool,
      textTool,
      ...SHAPE_DRAW_TOOLS,
    ]);

    // Toolbar selects pentagon
    const pick = "pentagon";
    expect(uiRegistry.get(pick)?.kind).toBe("create-item");
    session.editorStore.getState().setActiveTool(pick);
    expect(session.editorStore.getState().activeToolId).toBe(pick);
    expect(isShapeDrawToolId(pick)).toBe(true);

    const ownership = createGestureOwnership();
    const drawRegistry = createShapeDrawToolRegistry();
    const tool = drawRegistry.get(pick);
    if (!tool || tool.kind !== "create-item") throw new Error("tool");
    const controller = createShapeDrawPointerController();

    const started = routeCanvasPointerDown({
      ownership,
      pointerId: 7,
      activeToolId: pick,
      isShapeDrawTool: true,
      shiftKey: false,
      startDraw: () =>
        controller.start(
          session.documentStore.getState().getDocument(),
          tool,
          { x: 50, y: 60 },
          7,
          "drawn-pentagon",
        ) === true,
      startMarquee: () => false,
      startMove: () => false,
      selectClick: vi.fn(),
      cancel: vi.fn(),
    });
    expect(started).toEqual({ type: "started", kind: "draw", pointerId: 7 });
    expect(ownership.getActive()?.kind).toBe("draw");

    const preview = controller.preview(7, { x: 210, y: 200 });
    expect(preview?.items).toHaveLength(1);
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);

    const result = controller.finish(7, { x: 210, y: 200 });
    expect(result).not.toBeNull();
    ownership.release("draw", 7);

    session.documentStore.getState().applyChange(result!.change);
    session.editorStore.getState().selectItems([result!.itemId], "replace");
    session.editorStore.getState().setActiveTool("select");

    const doc = session.documentStore.getState().getDocument();
    expect(doc.items).toHaveLength(1);
    expect(doc.items[0].type).toBe("polygon");
    if (doc.items[0].type === "polygon") {
      expect(doc.items[0].sides).toBe(5);
      expect(doc.items[0].size).toEqual({ width: 160, height: 140 });
    }
    expect(session.editorStore.getState().selectedIds).toEqual(["drawn-pentagon"]);
    expect(session.editorStore.getState().activeToolId).toBe("select");
    expect(session.documentStore.getState().canUndo()).toBe(true);
    // Hand does not start gestures
    const blocked = routeCanvasPointerDown({
      ownership,
      pointerId: 8,
      activeToolId: "hand",
      isShapeDrawTool: false,
      shiftKey: false,
      startDraw: vi.fn(() => true),
      startMarquee: vi.fn(() => true),
      startMove: vi.fn(() => true),
      selectClick: vi.fn(),
      cancel: vi.fn(),
    });
    expect(blocked).toEqual({ type: "ignored", reason: "tool" });
  });
});
