import { describe, it, expect } from "vitest";
import { arrangeSelectionOperation as operation } from "./definition";
import { rectangleDefinition } from "../../items/rectangle/definition";
import { SKETCH_SCHEMA_VERSION, IDENTITY_MATRIX, type SketchDocument } from "../../domain/documents";
import { createSketchSession } from "../../application/editor/SketchSession";

function document(ids = ["A", "B", "C", "D", "E"]): SketchDocument {
  return { id: "arrange", name: "Arrange", schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [],
    items: ids.map(id => rectangleDefinition.create({ id, center: { x: 50, y: 50 } })) };
}
const order = (doc: SketchDocument, selectedIds: string[], mode: string) =>
  operation.buildChange({ document: doc, selectedIds }, mode)?.reorder;

describe("arrange selection", () => {
  it("moves one object in all four directions", () => {
    const doc = document();
    expect(order(doc, ["C"], "front")).toEqual(["A", "B", "D", "E", "C"]);
    expect(order(doc, ["C"], "forward")).toEqual(["A", "B", "D", "C", "E"]);
    expect(order(doc, ["C"], "backward")).toEqual(["A", "C", "B", "D", "E"]);
    expect(order(doc, ["C"], "back")).toEqual(["C", "A", "B", "D", "E"]);
  });
  it("preserves relative order for contiguous and separated selections", () => {
    const doc = document();
    expect(order(doc, ["C", "B"], "forward")).toEqual(["A", "D", "B", "C", "E"]);
    expect(order(doc, ["D", "B"], "backward")).toEqual(["B", "A", "D", "C", "E"]);
    expect(order(doc, ["D", "B"], "front")).toEqual(["A", "C", "E", "B", "D"]);
  });
  it("rejects no-ops, empty selections and unknown commands", () => {
    const doc = document();
    for (const [ids, mode] of [[[], "front"], [["E"], "forward"], [["E"], "front"], [["A"], "back"], [["A"], "backward"], [["B"], "invalid"]] as [string[], string][]) {
      expect(operation.buildChange({ document: doc, selectedIds: ids }, mode)).toBeNull();
    }
  });
  it("moves whole groups and reorders children only among siblings", () => {
    const doc = document(["A", "B", "C", "D"]);
    doc.items[1] = { ...doc.items[1], parentId: "G" };
    doc.items[2] = { ...doc.items[2], parentId: "G" };
    doc.items.splice(3, 0, { id: "G", type: "group", visible: true, parentId: null, transform: { ...IDENTITY_MATRIX } });
    expect(order(doc, ["G"], "front")).toEqual(["A", "D", "B", "C", "G"]);
    expect(order(doc, ["A"], "forward")).toEqual(["B", "C", "G", "A", "D"]);
    expect(order(doc, ["B"], "front")).toEqual(["A", "C", "B", "G", "D"]);
  });
  it("keeps geometry and selection, with one undo/redo step", () => {
    const doc = document();
    const session = createSketchSession(doc);
    session.editorStore.getState().selectItems(["B", "D"], "replace");
    const store = session.documentStore.getState();
    store.applyChange(operation.buildChange({ document: doc, selectedIds: ["B", "D"] }, "front")!);
    expect(session.documentStore.getState().history.past).toHaveLength(1);
    expect(session.editorStore.getState().selectedIds).toEqual(["B", "D"]);
    for (const item of doc.items) expect(session.documentStore.getState().getDocument().items.find(other => other.id === item.id)).toEqual(item);
    session.documentStore.getState().undo();
    expect(session.documentStore.getState().getDocument().items.map(item => item.id)).toEqual(["A", "B", "C", "D", "E"]);
    session.documentStore.getState().redo();
    expect(session.documentStore.getState().getDocument().items.map(item => item.id)).toEqual(["A", "C", "E", "B", "D"]);
    session.dispose();
  });
});
