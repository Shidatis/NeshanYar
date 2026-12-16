import { describe, expect, it, vi } from "vitest";
import { createSketchSession } from "../application/editor/SketchSession";
import { removeSketchItems } from "../application/editor/removeSketchItems";
import { commitNumericRotation } from "../application/interactions/rotation/commitNumericRotation";
import { getItemEditorRotation } from "../application/interactions/rotation/rotationAngle";
import { getItemGeometryCenter } from "../application/interactions/rotation/rotationPivot";
import { createRotationPointerController } from "../application/interactions/rotation/rotationPointer";
import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type SketchItem,
  type TextItem,
} from "../domain/documents";
import { createSelectionPropertiesReader } from "./selectionPropertiesSnapshot";
import { createTransformPreviewStore } from "./transformPreview";
import { shouldDeleteCanvasSelection } from "./canvas/controllers/deleteShortcut";
import { applyLayerSelectionChange } from "./layers/layersModel";

const rectangle: SketchItem = {
  id: "shape",
  type: "rectangle",
  visible: true,
  fill: "red",
  stroke: null,
  size: { width: 100, height: 50 },
  transform: { ...IDENTITY_MATRIX, e: 300 },
};
const artistic: TextItem = {
  id: "text",
  type: "text",
  mode: "artistic",
  visible: true,
  text: "تابلویار",
  fontFamily: "sans-serif",
  fontSize: 24,
  letterSpacing: 1,
  fill: "#123456",
  stroke: null,
  transform: { ...IDENTITY_MATRIX, a: 1.5, d: 0.75, e: 12, f: 52 },
};
function fixture(
  items: SketchItem[],
  selectedIds = items.filter((item) => item.visible).map((item) => item.id),
) {
  const document: SketchDocument = {
    id: "e43",
    name: "Example",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 820, height: 610 },
    displayUnit: "cm",
    customFonts: [],
    items,
  };
  const session = createSketchSession(document);
  session.editorStore.getState().selectItems(selectedIds, "replace");
  return {
    session,
    document,
    store: session.documentStore.getState,
    read: () => session.documentStore.getState().getDocument(),
  };
}

describe("E-43 numeric text rotation", () => {
  it.each([
    ["Persian Artistic", artistic],
    ["English Artistic", { ...artistic, text: "YOKOSO" }],
    [
      "Paragraph",
      { ...artistic, mode: "paragraph", frame: { width: 140, height: 75 } },
    ],
  ] as const)(
    "rotates %s around the same pivot at 45°, 90°, 180° and 360°",
    (_, item) => {
      const { session, document, read, store } = fixture([item]);
      const properties = createSelectionPropertiesReader(session, null);
      const pivot = getItemGeometryCenter(item)!;
      expect(properties.getSnapshot()).toMatchObject({
        rotation: 0,
        width: undefined,
        height: undefined,
      });
      expect(commitNumericRotation(session, 360)).toBe(false);
      expect(store().history.past).toHaveLength(0);
      for (const target of [45, 90, 180, 360]) {
        expect(commitNumericRotation(session, target)).toBe(true);
        const rotated = read().items[0] as TextItem;
        expect(getItemEditorRotation(rotated)).toBe(target % 360);
        const center = getItemGeometryCenter(rotated)!;
        expect(center.x).toBeCloseTo(pivot.x, 10);
        expect(center.y).toBeCloseTo(pivot.y, 10);
        expect(rotated).toMatchObject({
          fontSize: item.fontSize,
          text: item.text,
          mode: item.mode,
          letterSpacing: item.letterSpacing,
        });
        expect(rotated.frame).toEqual(item.frame);
      }
      const rotated = read();
      for (let i = 0; i < 4; i++) store().undo();
      expect(read()).toBe(document);
      for (let i = 0; i < 4; i++) store().redo();
      expect(read()).toBe(rotated);
    },
  );

  it("retains group angle and pivot through numeric edits, handle preview and history", () => {
    const items = [
      { ...artistic, rotationDegrees: 20 },
      { ...rectangle, rotationDegrees: 350 },
    ];
    const { session, read, store } = fixture(items);
    const previews = createTransformPreviewStore();
    const reader = createSelectionPropertiesReader(session, previews);
    const angles: Array<number | undefined> = [];
    const unsubscribe = reader.subscribe(() =>
      angles.push(reader.getSnapshot()?.rotation),
    );
    const ids = session.editorStore.getState().selectedIds;
    const pivot = session.pivotState.getPivot(read(), ids)!;
    expect(reader.getSnapshot()).toMatchObject({
      rotation: 350,
      width: undefined,
      height: undefined,
    });
    expect(commitNumericRotation(session, 45)).toBe(true);
    expect(angles.at(-1)).toBe(45); // Committed semantic angle, even when per-item angles wrap differently.
    expect(read().items.map(getItemEditorRotation)).toEqual([75, 45]);
    expect(session.pivotState.getPivot(read(), ids)).toEqual(pivot);
    const controller = createRotationPointerController();
    expect(
      controller.start(read(), ids, { x: pivot.x + 100, y: pivot.y }, 1, {
        pivotDoc: pivot,
      }),
    ).toBe(true);
    const preview = controller.preview(1, { x: pivot.x, y: pivot.y - 100 })!;
    previews.set({ document: preview, rotationDeltaDegrees: 90 });
    expect(reader.getSnapshot()?.rotation).toBe(135);
    expect(store().history.past).toHaveLength(1);
    controller.cancel(1);
    previews.set(null);
    store().undo();
    expect(reader.getSnapshot()?.rotation).toBe(350);
    store().redo();
    expect(reader.getSnapshot()?.rotation).toBe(45);
    expect(session.pivotState.getPivot(read(), ids)).toEqual(pivot);
    unsubscribe();
  });

  it("keeps dimensions enabled for shape-only selections", () => {
    const { session } = fixture([rectangle, { ...rectangle, id: "shape2" }]);
    expect(
      createSelectionPropertiesReader(session, null).getSnapshot(),
    ).toMatchObject({
      width: expect.any(Number),
      height: expect.any(Number),
      rotation: 0,
    });
  });

  it("keeps a text draft safe from conflicting numeric rotation", () => {
    const { session, store } = fixture([artistic]);
    const reader = createSelectionPropertiesReader(session, null);
    expect(reader.getSnapshot()?.rotation).toBe(0);
    session.textEdit.begin({ ...artistic, text: "unsaved" }, artistic.id);
    expect(reader.getSnapshot()).toBeNull();
    expect(commitNumericRotation(session, 45)).toBe(false);
    expect(store().history.past).toHaveLength(0);
    session.textEdit.end();
    expect(reader.getSnapshot()?.rotation).toBe(0);
  });
});

describe("E-43 deletion", () => {
  it("deletes a group selected in Layers, including nested hidden children, in one step", () => {
    const group = { id: "g", type: "group" as const, visible: true, transform: IDENTITY_MATRIX };
    const { session, document, read, store } = fixture([
      rectangle,
      { ...rectangle, id: "child", parentId: "g" },
      { ...artistic, visible: false, parentId: "inner" },
      { ...group, id: "inner", parentId: "g" },
      group,
    ], []);
    applyLayerSelectionChange(session, ["g"], ["g", rectangle.id]);
    expect(removeSketchItems(session, "selection", () => {})).toBe(true);
    expect(read().items).toEqual([rectangle]);
    expect(store().history.past).toHaveLength(1);
    store().undo();
    expect(read()).toEqual(document);
    store().redo();
    expect(read().items).toEqual([rectangle]);
  });
  it.each(
    [[rectangle], [artistic], [artistic, rectangle]].map((items) => ({
      items,
    })),
  )("deletes selected items in one undoable commit", ({ items }) => {
    const { session, document, read, store } = fixture(items);
    const clearPreview = vi.fn();
    session.textPreview.set({ id: artistic.id, fontSize: 48 });
    expect(removeSketchItems(session, "selection", clearPreview)).toBe(true);
    expect(store().history.past).toHaveLength(1);
    expect(read().items).toEqual([]);
    expect(session.editorStore.getState().selectedIds).toEqual([]);
    expect(session.textPreview.get()).toBeNull();
    expect(clearPreview).toHaveBeenCalledOnce();
    store().undo();
    expect(read()).toBe(document);
    store().redo();
    expect(read().items).toEqual([]);
  });

  it("restores rotated text when undoing its deletion", () => {
    const { session, read, store } = fixture([artistic]);
    commitNumericRotation(session, 90);
    const rotated = read();
    removeSketchItems(session, "selection", () => {});
    store().undo();
    expect(read()).toBe(rotated);
    expect(getItemEditorRotation(read().items[0])).toBe(90);
  });

  it("does nothing with no selection, an active text draft or an empty page", () => {
    const clearPreview = vi.fn();
    const { session, store } = fixture([artistic], []);
    expect(removeSketchItems(session, "selection", clearPreview)).toBe(false);
    session.editorStore.getState().selectItems([artistic.id], "replace");
    session.textEdit.begin(artistic, artistic.id);
    expect(removeSketchItems(session, "selection", clearPreview)).toBe(false);
    expect(session.textEdit.isEditing()).toBe(true);
    expect(store().history.past).toHaveLength(0);
    const empty = fixture([]);
    expect(removeSketchItems(empty.session, "page", clearPreview)).toBe(false);
    expect(empty.store().history.past).toHaveLength(0);
    expect(clearPreview).not.toHaveBeenCalled();
  });

  it.each(["existing", "new"])(
    "clears all items, including hidden ones, while discarding a %s text draft",
    (kind) => {
      const items = [artistic, { ...rectangle, visible: false }];
      const { session, read, document, store } = fixture(items);
      session.viewportStore.setViewport({
        zoom: 2.5,
        offsetX: -70,
        offsetY: 80,
      });
      const viewport = session.viewportStore.getState();
      session.textEdit.begin(
        {
          ...artistic,
          text: "unsaved",
          id: kind === "new" ? "draft" : artistic.id,
        },
        kind === "new" ? null : artistic.id,
      );
      session.textPreview.set({ id: artistic.id, fontSize: 64 });
      expect(
        removeSketchItems(session, "page", () =>
          expect(session.textEdit.getSnapshot()).toBeNull(),
        ),
      ).toBe(true);
      expect(read()).toEqual({ ...document, items: [] });
      expect(session.viewportStore.getState()).toBe(viewport);
      expect(session.textPreview.get()).toBeNull();
      expect(session.editorStore.getState().selectedIds).toEqual([]);
      expect(store().history.past).toHaveLength(1);
      store().undo();
      expect(read()).toBe(document);
      store().redo();
      expect(read().items).toEqual([]);
    },
  );
});

describe("E-43 Delete key routing", () => {
  const event = {
    key: "Delete",
    target: null,
    defaultPrevented: false,
    isComposing: false,
    repeat: false,
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    shiftKey: false,
  };
  it.each([
    "input",
    "textarea",
    '[role="combobox"]',
    '[role="dialog"]',
    '[contenteditable="plaintext-only"]',
  ])("preserves the native Delete key in %s", (selector) => {
    const element = {
      closest: (query: string) =>
        query.split(",").some((part) => part.trim() === selector) ? {} : null,
    };
    expect(
      shouldDeleteCanvasSelection(
        { ...event, target: element as unknown as EventTarget },
        null,
        true,
        false,
      ),
    ).toBe(false);
    expect(shouldDeleteCanvasSelection(event, element, true, false)).toBe(
      false,
    );
  });
  it("accepts plain Delete only when Sketch owns keys and no gesture is active", () => {
    const dialog = {};
    const row = { closest: (selector: string) => selector.includes('[role="dialog"]') ? dialog : null };
    const key = { ...event, target: row as unknown as EventTarget };
    expect(shouldDeleteCanvasSelection(key, row, true, false)).toBe(false);
    expect(shouldDeleteCanvasSelection(key, row, true, false, row as unknown as HTMLElement)).toBe(true);
    expect(shouldDeleteCanvasSelection(event, null, true, false)).toBe(true);
    expect(shouldDeleteCanvasSelection(event, null, false, false)).toBe(false);
    expect(shouldDeleteCanvasSelection(event, null, true, true)).toBe(false);
    expect(
      shouldDeleteCanvasSelection(
        { ...event, key: "Escape" },
        null,
        true,
        false,
      ),
    ).toBe(false);
    expect(
      shouldDeleteCanvasSelection(
        { ...event, isComposing: true },
        null,
        true,
        false,
      ),
    ).toBe(false);
  });
});
