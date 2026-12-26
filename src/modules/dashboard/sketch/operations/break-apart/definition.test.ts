import { expect, it } from "vitest";
import { createSketchSession } from "../../application/editor/SketchSession";
import { assembleSvgItems } from "../../commands/import-svg/svgGroups";
import { IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION, type ImportedSvgItem } from "../../domain/documents";
import { breakApartSelectedItems, getSelectedBreakApartTarget } from "../../workspace/canvasRight/settings/selectionActions";
import { getBreakApartTarget } from "./definition";

it("splits converted lettering in place inside a visible nested group", async () => {
  const outer = { id: "outer", name: "logo" };
  const inner = { id: "inner", name: "letters" };
  const leaf = (id: string): ImportedSvgItem => ({
    id, type: "svg", visible: true, markup: "<path d='M0 0h10v10z'/>",
    viewBox: { x: 0, y: 0, width: 10, height: 10 }, transform: { ...IDENTITY_MATRIX },
  });
  const items = assembleSvgItems(
    [leaf("a"), { ...leaf("word"), convertedFromText: true }, leaf("c")],
    [{ groups: [outer, inner] }, { groups: [outer, inner] }, { groups: [outer] }],
  );
  const session = createSketchSession({
    id: "doc", schemaVersion: SKETCH_SCHEMA_VERSION, name: "test",
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items,
  });
  const store = session.documentStore.getState();
  const document = store.getDocument();
  const selectedIds = ["word"];
  const hidden = items.map(item => item.id === "outer" ? { ...item, visible: false } : item);
  expect(getBreakApartTarget({ document: { ...document, items: hidden }, selectedIds })).toBeNull();
  session.editorStore.getState().selectItems(selectedIds);
  const target = getSelectedBreakApartTarget(session);
  expect(target?.id).toBe("word");
  expect(await breakApartSelectedItems(session, {
    target, parts: [leaf("p1"), leaf("p2")],
  })).toBe(true);
  const split = store.getDocument().items;
  expect(split.map(i => i.id)).toEqual(["a", "p1", "p2", "inner", "c", "outer"]);
  expect(split.slice(1, 3).map(i => i.parentId)).toEqual(["inner", "inner"]);
  store.undo();
  expect(store.getDocument().items).toEqual(document.items);
  store.redo();
  expect(store.getDocument().items).toEqual(split);
});
