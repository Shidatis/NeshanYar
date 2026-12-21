import { describe, expect, it } from "vitest";

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type EditableVectorItem,
  type SketchDocument,
  type SketchItem,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { convertTextToCurvesOperation } from "./definition";

const text = (id: string, value = "سلام"): TextItem => ({
  id,
  type: "text",
  visible: true,
  text: value,
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 24,
  letterSpacing: 0,
  fill: "#111",
  stroke: null,
  transform: { ...IDENTITY_MATRIX, e: 10 },
});
const curves = (id: string): EditableVectorItem => ({
  id,
  type: "svg",
  visible: true,
  transform: { ...IDENTITY_MATRIX, e: 10 },
  markup: "<svg/>",
  viewBox: { x: 0, y: 0, width: 10, height: 10 },
  fill: "#111",
  stroke: null,
  vectorPaths: [{ d: "M0 0H10V10H0Z", fill: "#111" }],
});
const rect: SketchItem = {
  id: "r",
  type: "rectangle",
  visible: true,
  fill: "#fff",
  stroke: null,
  size: { width: 10, height: 10 },
  transform: IDENTITY_MATRIX,
};
const doc = (items: SketchItem[]): SketchDocument => ({
  id: "d",
  name: "t",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  displayUnit: "mm",
  page: { width: 100, height: 100 },
  customFonts: [],
  items,
});

describe("convert-text-to-curves operation (Stage 2)", () => {
  it("is registered and needs a selected, non-empty text", () => {
    const registry = createSketchOperationRegistry();
    const document = doc([text("a"), text("blank", "  "), rect]);
    expect(registry.canExecute("convert-text-to-curves", { document, selectedIds: ["a"] })).toBe(true);
    expect(convertTextToCurvesOperation.canExecute({ document, selectedIds: ["blank", "r"] })).toBe(false);
  });

  it("rejects unselected, duplicate, missing or non-vector replacements", () => {
    const document = doc([text("a"), text("b"), rect]);
    const context = { document, selectedIds: ["a"] };
    expect(convertTextToCurvesOperation.buildChange(context, { converted: [curves("b")] })).toBeNull();
    expect(convertTextToCurvesOperation.buildChange(context, { converted: [curves("a"), curves("a")] })).toBeNull();
    expect(convertTextToCurvesOperation.buildChange(context, { converted: [] })).toBeNull();
    expect(convertTextToCurvesOperation.buildChange(context, { converted: [rect] })).toBeNull();
    expect(convertTextToCurvesOperation.buildChange(context, undefined)).toBeNull();
  });

  it("replaces every selected text in place in ONE history commit; undo / redo round-trip", () => {
    const original = doc([text("a"), rect, text("b")]);
    const store = createSketchDocumentStore(original);
    const change = convertTextToCurvesOperation.buildChange(
      { document: original, selectedIds: ["b", "a"] },
      { converted: [curves("b"), curves("a")] },
    );
    expect(change).not.toBeNull();
    const pastBefore = store.getState().history.past.length;

    store.getState().applyChange(change!);
    const converted = store.getState().getDocument();
    expect(converted.items.map((item) => [item.id, item.type])).toEqual([
      ["a", "svg"],
      ["r", "rectangle"],
      ["b", "svg"],
    ]);
    expect(store.getState().history.past.length).toBe(pastBefore + 1);

    store.getState().undo();
    expect(store.getState().getDocument().items).toEqual(original.items);

    store.getState().redo();
    expect(store.getState().getDocument().items).toEqual(converted.items);
  });
});
