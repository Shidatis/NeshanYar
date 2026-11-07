import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";
import { selectAtDocumentPoint } from "@/modules/dashboard/sketch/workspace/canvas/canvasSelection";

import SketchLayers from "./SketchLayers";
import { applyLayerSelectionChange, setLayerVisibility } from "./layersModel";

function rect(id: string, name: string, x = 100): SketchItem {
  return {
    ...rectangleDefinition.create({ id, center: { x, y: 100 } }),
    name,
  };
}

/** A (bottom) and B (top) overlap at (100,100); C is separate. */
function createSession() {
  return createSketchSession({
    id: "visibility-layers",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Visibility",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [rect("A", "Alpha"), rect("B", "Beta"), rect("C", "Gamma", 500)],
  });
}

function rows(session: ReturnType<typeof createSession>) {
  const html = renderToStaticMarkup(<SketchLayers session={session} />);
  return (html.match(/<div[^>]*role="row"[^>]*>/g) ?? []).map((row) => ({
    key: /data-key="([^"]*)"/.exec(row)![1],
    selected: /aria-selected="true"/.test(row),
  }));
}

function legacySnapshot() {
  const state = useSketchStore.getState();
  return JSON.stringify({ items: state.items, selectedIds: state.selectedIds });
}

describe("Layers visibility (Document store)", () => {
  it("hides through one history entry, undo/redo restore", () => {
    const session = createSession();

    expect(setLayerVisibility(session, "B", false)).toBe(true);
    expect(session.documentStore.getState().history.past).toHaveLength(1);

    // Same state again: no-op, no history.
    expect(setLayerVisibility(session, "B", false)).toBe(false);
    expect(session.documentStore.getState().history.past).toHaveLength(1);

    session.documentStore.getState().undo();
    expect(
      session.documentStore.getState().getDocument().items[1].visible,
    ).toBe(true);
    session.documentStore.getState().redo();
    expect(
      session.documentStore.getState().getDocument().items[1].visible,
    ).toBe(false);
  });

  it("8. hiding removes only that id from the selection, without extra history", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["C", "B", "A"], "replace");

    setLayerVisibility(session, "B", false);

    expect(session.editorStore.getState().selectedIds).toEqual(["C", "A"]);
    expect(session.documentStore.getState().history.past).toHaveLength(1);

    setLayerVisibility(session, "C", false);
    setLayerVisibility(session, "A", false);
    expect(session.editorStore.getState().selectedIds).toEqual([]);
  });

  it("9. hidden item stays in Layers and cannot be selected from Layers", () => {
    const session = createSession();
    setLayerVisibility(session, "B", false);

    const list = rows(session);
    expect(list.map((row) => row.key)).toEqual(["C", "B", "A"]);

    const html = renderToStaticMarkup(<SketchLayers session={session} />);
    expect(html).toContain("مخفی");
    expect(html).toMatch(/aria-label="نمایش Beta"/);

    applyLayerSelectionChange(session, new Set(["B"]), ["C", "B", "A"]);
    expect(session.editorStore.getState().selectedIds).toEqual([]);

    applyLayerSelectionChange(session, new Set(["A", "B"]), ["C", "B", "A"]);
    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);

    applyLayerSelectionChange(session, "all", ["C", "B", "A"]);
    expect(session.editorStore.getState().selectedIds).toEqual(["A", "C"]);
  });

  it("10. hidden item is not rendered on Canvas and not hit-tested", () => {
    const session = createSession();
    const point = { x: 100, y: 100 };

    expect(
      hitTestDocument(session.documentStore.getState().getDocument(), point)
        ?.id,
    ).toBe("B");

    setLayerVisibility(session, "B", false);
    const document = session.documentStore.getState().getDocument();

    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);
    expect(markup.match(/transform="matrix\(/g)).toHaveLength(2);

    // Topmost visible item under the point is now A.
    expect(hitTestDocument(document, point)?.id).toBe("A");
    selectAtDocumentPoint(document, point, session.editorStore.getState());
    expect(session.editorStore.getState().selectedIds).toEqual(["A"]);
  });

  it("eye button is enabled with an accessible label", () => {
    const html = renderToStaticMarkup(
      <SketchLayers session={createSession()} />,
    );
    const eyes = (html.match(/<button[^>]*>/g) ?? []).filter((button) =>
      /aria-label="مخفی کردن (Alpha|Beta|Gamma)"/.test(button),
    );
    expect(eyes).toHaveLength(3);
    for (const eye of eyes) {
      expect(eye).not.toMatch(/disabled=""/);
      expect(eye).toMatch(/type="button"/);
    }
  });

  it("11. never touches the legacy Sketch.store", () => {
    const before = legacySnapshot();
    const session = createSession();
    session.editorStore.getState().selectItems(["B"], "replace");
    setLayerVisibility(session, "B", false);
    setLayerVisibility(session, "B", true);
    rows(session);
    expect(legacySnapshot()).toBe(before);
  });
  it("redo that hides a selected item prunes it via the session subscription", () => {
    const session = createSession();
    const editor = () => session.editorStore.getState();
    const history = () => session.documentStore.getState().history;

    setLayerVisibility(session, "B", false);
    session.documentStore.getState().undo();
    expect(history().past).toHaveLength(0);
    expect(history().future).toHaveLength(1);

    // B is visible again; select it alongside others (order C, B, A).
    editor().selectItems(["C", "B", "A"], "replace");
    expect(editor().selectedIds).toEqual(["C", "B", "A"]);

    // Redo hides B directly through the document store (no Layers call).
    session.documentStore.getState().redo();

    expect(
      session.documentStore.getState().getDocument().items[1].visible,
    ).toBe(false);
    expect(editor().selectedIds).toEqual(["C", "A"]);
    expect(history().past).toHaveLength(1);
    expect(history().future).toHaveLength(0);

    // Undo again reveals B; selection is not restored (not required).
    session.documentStore.getState().undo();
    expect(editor().selectedIds).toEqual(["C", "A"]);
  });

  it("selection is untouched when visibility does not change (reorder / visible edits)", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["C", "A"], "replace");
    const selection = session.editorStore.getState().selectedIds;

    session.documentStore.getState().applyChange({ reorder: ["C", "B", "A"] });
    expect(session.editorStore.getState().selectedIds).toBe(selection);

    setLayerVisibility(session, "B", false);
    setLayerVisibility(session, "B", true);
    expect(session.editorStore.getState().selectedIds).toBe(selection);
  });

  it("disposed session no longer prunes (no leaked subscription)", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "B"], "replace");
    session.dispose();

    session.documentStore.getState().applyChange({
      update: [
        {
          ...session.documentStore.getState().getDocument().items[1],
          visible: false,
        },
      ],
    });
    expect(session.editorStore.getState().selectedIds).toEqual(["A", "B"]);
  });
});
