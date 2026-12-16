import { expect, it } from "vitest";
import { createSketchSession } from "../../application/editor/SketchSession";
import { removeSketchItems } from "../../application/editor/removeSketchItems";
import { getMarqueeSelectedIds } from "../../application/interactions/marquee/marqueeSelection";
import { IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION, type SketchItem } from "../../domain/documents";
import { rectangleDefinition } from "../../items/rectangle/definition";
import { getLayerTree } from "../../workspace/layers/layerTree";

const group = (id: string, parentId?: string): SketchItem => ({
  id, type: "group", visible: true, parentId, transform: IDENTITY_MATRIX,
});
const rect = (id: string, parentId: string, x = 100) => ({
  ...rectangleDefinition.create({ id, center: { x, y: 100 } }), parentId,
});

it("removes emptied ancestor rows after a bulk canvas delete, including undo and redo", () => {
  const items: SketchItem[] = [
    ...Array.from({ length: 500 }, (_, i) => rect("r" + i, "inner")),
    group("inner", "outer"), group("outer"),
    rect("inside", "partial"), rect("outside", "partial", 600), group("partial"),
    rect("hiddenChild", "hidden"), { ...group("hidden"), visible: false },
    group("unrelated"),
  ];
  const session = createSketchSession({
    id: "bulk", name: "bulk", schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items,
  });
  const store = session.documentStore.getState;
  const ids = getMarqueeSelectedIds(store().getDocument(), { x: 0, y: 0, width: 300, height: 300 });
  expect(ids).toHaveLength(501);
  session.editorStore.getState().selectItems(ids);
  expect(removeSketchItems(session, "selection", () => {})).toBe(true);
  const rows = () => getLayerTree(store().getDocument().items,
    new Set(["outer", "inner", "partial", "hidden"]), "").map(row => [row.item.id, row.count]);
  const remaining = [["unrelated", 0], ["hidden", 1], ["hiddenChild", 0], ["partial", 1], ["outside", 0]];
  expect(rows()).toEqual(remaining);
  store().undo();
  expect(store().getDocument().items).toEqual(items);
  store().redo();
  expect(rows()).toEqual(remaining);
});
