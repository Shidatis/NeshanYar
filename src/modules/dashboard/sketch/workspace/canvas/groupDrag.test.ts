import { alignmentSelectionIds } from "../../operations/align-selection/definition";
import { selectAtDocumentPoint } from "./canvasSelection";
import { expect, it } from "vitest";
import { createSketchSession } from "../../application/editor/SketchSession";
import { createMoveSelectionPointerController, resolveMoveSelectionIds } from "../../application/interactions/move/moveSelectionPointer";
import { IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION } from "../../domain/documents";
import { rectangleDefinition } from "../../items/rectangle/definition";
import { applyLayerSelectionChange } from "../layers/layersModel";
import { getSelectionVisualBounds, groupDragTarget } from "./selectionVisualBounds";

it("drags the selected group over another layer and across gaps between members", () => {
  const rect = (id: string, x: number) => ({
    ...rectangleDefinition.create({ id, center: { x, y: 100 } }), fill: "#ff0000",
  });
  const session = createSketchSession({
    id: "test", name: "layers", schemaVersion: SKETCH_SCHEMA_VERSION,
    displayUnit: "mm", page: { width: 600, height: 300 }, customFonts: [],
    items: [
      { ...rect("a", 100), parentId: "g" },
      { ...rect("b", 400), parentId: "g" },
      { id: "g", type: "group", transform: IDENTITY_MATRIX, visible: true },
      rect("front", 100),
    ],
  });
  applyLayerSelectionChange(session, ["g"], ["front", "g"]);
  const doc = session.documentStore.getState().getDocument();
  const ids = session.editorStore.getState().selectedIds;
  const bounds = getSelectionVisualBounds(doc, ids, 1);
  for (const x of [100, 250]) {
    const start = { x, y: 100 };
    const target = groupDragTarget(doc, ids, bounds, start);
    expect(target).toBe("g");
    const move = createMoveSelectionPointerController();
    expect(move.start(doc, [target!], start, 1)).toBe(true);
    const result = move.finish(1, { x: x + 20, y: 100 });
    expect(result?.change?.update?.map(item => item.id)).toEqual(["a", "b"]);
  }
  expect(groupDragTarget(doc, ids, bounds, { x: 510, y: 100 })).toBeUndefined();
});

it("moves the lower Alt-selected shape and uses the hovered layer for alignment", () => {
  const point = { x: 100, y: 100 };
  const session = createSketchSession({
    id: "test", name: "layers", schemaVersion: SKETCH_SCHEMA_VERSION,
    displayUnit: "mm", page: { width: 600, height: 300 }, customFonts: [],
    items: ["back", "front"].map(id => ({
      ...rectangleDefinition.create({ id, center: point }), fill: "#ff0000",
    })),
  });
  const doc = session.documentStore.getState().getDocument();
  applyLayerSelectionChange(session, ["front"], ["front", "back"]);
  selectAtDocumentPoint(doc, point, session.editorStore.getState(), false, 1, false, true);
  const ids = session.editorStore.getState().selectedIds;
  expect(ids).toEqual(["back"]);
  const target = groupDragTarget(doc, ids, getSelectionVisualBounds(doc, ids, 1), point, 1);
  expect(target).toBe("back");
  const move = createMoveSelectionPointerController();
  move.start(doc, [target!], point, 1);
  expect(move.finish(1, { x: 130, y: 100 })?.change?.update?.map(item => item.id)).toEqual(ids);
  expect(alignmentSelectionIds(doc, ids, "left", point, 1)).toEqual(["back", "front"]);
  expect(alignmentSelectionIds(doc, ids, "page", point, 1)).toEqual(ids);
});

it("moves separate selected outlines together from their empty interior or gap", () => {
  const session = createSketchSession({
    id: "test", name: "layers", schemaVersion: SKETCH_SCHEMA_VERSION,
    displayUnit: "mm", page: { width: 600, height: 300 }, customFonts: [],
    items: [100, 400].map(x => rectangleDefinition.create({ id: String(x), center: { x, y: 100 } })),
  });
  const doc = session.documentStore.getState().getDocument();
  const ids = ["100", "400"];
  const bounds = getSelectionVisualBounds(doc, ids, 1);
  for (const x of [100, 250, 400]) {
    const start = { x, y: 100 };
    const target = groupDragTarget(doc, ids, bounds, start);
    expect(target).toBeDefined();
    const move = createMoveSelectionPointerController();
    expect(move.start(doc, resolveMoveSelectionIds(target!, ids), start, 1)).toBe(true);
    expect(move.finish(1, { x: x + 20, y: 100 })?.change?.update?.map(item => item.id)).toEqual(ids);
  }
  expect(groupDragTarget(doc, ids, bounds, { x: 599, y: 100 })).toBeUndefined();
});
