import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  isValidPage,
  isValidDocument,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents/document";

const createDocument = (): SketchDocument => ({
  id: "doc-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "Test Document",
  page: {
    width: 800,
    height: 600,
  },
  displayUnit: "mm",
  items: [],
  customFonts: [],
});

describe("Sketch Document", () => {
  it("accepts valid page dimensions", () => {
    expect(
      isValidPage({
        width: 800,
        height: 600,
      }),
    ).toBe(true);
  });

  it("rejects invalid page dimensions", () => {
    expect(
      isValidPage({
        width: 0,
        height: 600,
      }),
    ).toBe(false);
  });

  it("accepts a valid document", () => {
    expect(isValidDocument(createDocument())).toBe(true);
  });

  // ============================================
  // Display Unit Validation
  // ============================================

  it.each(["mm", "cm", "inch"] as const)("accepts %s display unit", (unit) => {
    const doc = createDocument();

    doc.displayUnit = unit;

    expect(isValidDocument(doc)).toBe(true);
  });

  it("rejects px as display unit", () => {
    const doc = {
      ...createDocument(),
      displayUnit: "px",
    } as unknown as SketchDocument;

    expect(isValidDocument(doc)).toBe(false);
  });

  it("rejects unknown display units", () => {
    const doc = {
      ...createDocument(),
      displayUnit: "meter",
    } as unknown as SketchDocument;

    expect(isValidDocument(doc)).toBe(false);
  });

  it("rejects empty display unit", () => {
    const doc = {
      ...createDocument(),
      displayUnit: "",
    } as unknown as SketchDocument;

    expect(isValidDocument(doc)).toBe(false);
  });

  // ============================================
  // Item Validation
  // ============================================

  it("rejects duplicate item IDs", () => {
    const doc = createDocument();

    const rectangle = {
      id: "item-1",
      type: "rectangle" as const,
      visible: true,
      transform: {
        a: 1,
        b: 0,
        c: 0,
        d: 1,
        e: 0,
        f: 0,
      },
      size: {
        width: 100,
        height: 50,
      },
      fill: "#0C9E9E",
      stroke: null,
    };

    doc.items = [rectangle, { ...rectangle }];

    expect(isValidDocument(doc)).toBe(false);
  });

  it("rejects an invalid schema version", () => {
    const doc = createDocument();

    const invalidDoc = {
      ...doc,
      schemaVersion: 999,
    } as unknown as SketchDocument;

    expect(isValidDocument(invalidDoc)).toBe(false);
  });

  it("accepts an empty document", () => {
    const doc = createDocument();

    expect(doc.items).toHaveLength(0);
    expect(isValidDocument(doc)).toBe(true);
  });
});
