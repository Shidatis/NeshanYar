import { describe, it, expect } from "vitest";
import { applyTextProperty } from "./textPanelModel";
import { createSketchSession } from "../../../application/editor/SketchSession";
import { textDefinition } from "../../../items/text/definition";
import { SKETCH_SCHEMA_VERSION } from "../../../domain/documents";
import { resolveTextEditCommit } from "../../../application/interactions/text/textEditing";
function fixture() {
  const item = { ...textDefinition.create({ id: "text", center: { x: 10, y: 10 } }), text: "سلام" };
  const session = createSketchSession({ id: "doc", name: "Test", schemaVersion: SKETCH_SCHEMA_VERSION, page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [], items: [item] });
  session.editorStore.getState().selectItems([item.id], "replace");
  return { session, item };
}
describe("empty text from settings", () => {
  it("allows deleting the last character and typing replacement without committing", () => {
    const { session, item } = fixture();
    session.textEdit.begin(item, item.id);
    expect(applyTextProperty(session, item.id, "text", "")).toBe("applied");
    expect(session.textEdit.getSnapshot()?.draft.text).toBe("");
    expect(session.documentStore.getState().getDocument().items[0]).toEqual(item);
    expect(session.documentStore.getState().history.past).toHaveLength(0);
    applyTextProperty(session, item.id, "text", "تازه");
    expect(session.textEdit.getSnapshot()?.draft.text).toBe("تازه");
    session.dispose();
  });
  it("removes a cleared draft when editing ends", () => {
    const { session, item } = fixture();
    session.textEdit.begin(item, item.id);
    applyTextProperty(session, item.id, "text", "");
    expect(resolveTextEditCommit(session.textEdit.end(), session.documentStore.getState().getDocument())?.change).toEqual({ remove: [item.id] });
    session.dispose();
  });
  it.each(["", "   "])("commits empty panel input with undo/redo: %j", value => {
    const { session, item } = fixture();
    expect(applyTextProperty(session, item.id, "text", value)).toBe("applied");
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    session.documentStore.getState().undo();
    expect(session.documentStore.getState().getDocument().items).toEqual([item]);
    session.documentStore.getState().redo();
    expect(session.documentStore.getState().getDocument().items).toHaveLength(0);
    session.dispose();
  });
});
