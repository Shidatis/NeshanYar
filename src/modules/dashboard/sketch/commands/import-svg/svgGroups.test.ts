import { expect, it } from "vitest";
import { createSketchSession } from "../../application/editor/SketchSession";
import { copySketchSelection, pasteSketchClipboard, duplicateSketchSelection } from "../../application/clipboard/clipboardActions";
import { IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION, type ImportedSvgItem } from "../../domain/documents";
import { getGroupSelectionProperties, buildGroupShapePropertyChange } from "../../operations/set-shape-property/groupSelectionProperties";
import { paintTargetIds } from "../../workspace/canvasRight/appearanceModel";
import { assembleSvgItems } from "./svgGroups";

it("preserves nested SVG order, paint targets, transforms and independent copies", () => {
  const outer = { id: "outer", name: "logo" };
  const inner = { id: "inner", name: "diamond" };
  const leaf = (id: string, width: number): ImportedSvgItem => ({
    id, type: "svg", visible: true, markup: "<rect width='10' height='10'/>",
    viewBox: { x: 0, y: 0, width: 10, height: 10 }, transform: { ...IDENTITY_MATRIX },
    importedAppearance: { paintMode: "single", fill: width ? null : "#fff",
      stroke: width ? { width, color: "#fff", join: "round", mode: "normal", position: "outside", miterLimit: 4 } : null },
  });
  const items = assembleSvgItems([leaf("a", 6), leaf("b", 3.5), leaf("c", 0)],
    [{ groups: [outer, inner] }, { groups: [outer, inner] }, { groups: [outer] }]);
  expect(items.map(i => i.id)).toEqual(["a", "b", "inner", "c", "outer"]);
  const selectedIds = ["outer"];
  expect(paintTargetIds(items, selectedIds, { target: "stroke-color", value: "#f00" }).sort()).toEqual(["a", "b"]);
  expect(paintTargetIds(items, selectedIds, { target: "fill", value: "#f00" })).toEqual(["c"]);
  const session = createSketchSession({
    id: "doc", schemaVersion: SKETCH_SCHEMA_VERSION, name: "test",
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items,
  });
  const document = session.documentStore.getState().getDocument();
  expect(getGroupSelectionProperties(document, selectedIds)?.width).toBe(10);
  for (const property of ["rotation", "width"] as const) {
    expect(buildGroupShapePropertyChange({ document, selectedIds }, { property, value: 30 })?.update).toHaveLength(3);
  }
  session.editorStore.getState().selectItems(selectedIds);
  expect(copySketchSelection(session)).toBe(true);
  expect(pasteSketchClipboard(session, { x: 100, y: 100 })).toBe(true);
  expect(duplicateSketchSelection(session)).toBe(true);
  const final = session.documentStore.getState().getDocument().items;
  expect(final).toHaveLength(15);
  const roots = final.filter(item => !item.parentId);
  expect(roots).toHaveLength(3);
  for (const root of roots) expect(final.filter(i => i.parentId === root.id)).toHaveLength(2);
  expect(session.editorStore.getState().selectedIds).toEqual([roots[2].id]);
});
