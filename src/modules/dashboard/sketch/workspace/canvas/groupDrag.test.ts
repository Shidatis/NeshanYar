import { expect, it } from "vitest";
import { createSketchSession } from "../../application/editor/SketchSession";
import { createMoveSelectionPointerController } from "../../application/interactions/move/moveSelectionPointer";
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
