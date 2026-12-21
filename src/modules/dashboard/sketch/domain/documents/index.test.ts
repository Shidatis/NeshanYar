
import { describe, expect, it } from "vitest";

import {
  DOCUMENT_UNIT,
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  isValidPage,
  type SketchDocument,
  type SketchItem,
  type SketchDocumentChange,
  type Matrix2D,
} from "./index";

describe("Sketch Document Public API", () => {
  it("exports document constants", () => {
    expect(DOCUMENT_UNIT).toBe("px");
    expect(SKETCH_SCHEMA_VERSION).toBe(1);
  });

  it("exports geometry primitives", () => {
    const matrix: Matrix2D = IDENTITY_MATRIX;

    expect(matrix.a).toBe(1);
    expect(matrix.d).toBe(1);
  });

  it("exports document validation", () => {
    expect(
      isValidPage({
        width: 800,
        height: 600,
      })
    ).toBe(true);
  });

  it("exports document model types", () => {
    const items: SketchItem[] = [];

    const change: SketchDocumentChange = {
      remove: [],
    };

    const documentId: SketchDocument["id"] = "doc-1";

    expect(items).toHaveLength(0);
    expect(change.remove).toEqual([]);
    expect(documentId).toBe("doc-1");
  });
});
