
import { describe, expectTypeOf, it } from "vitest";

import type {
  SketchDocumentChange,
  SketchItemAddition,
} from "./changes";

import type { SketchItem } from "./items";

describe("Sketch Document Changes", () => {
  it("supports atomic document operations", () => {
    expectTypeOf<SketchDocumentChange>()
      .toHaveProperty("remove")
      .toEqualTypeOf<string[] | undefined>();

    expectTypeOf<SketchDocumentChange>()
      .toHaveProperty("add")
      .toEqualTypeOf<SketchItemAddition[] | undefined>();

    expectTypeOf<SketchDocumentChange>()
      .toHaveProperty("update")
      .toEqualTypeOf<SketchItem[] | undefined>();

    expectTypeOf<SketchDocumentChange>()
      .toHaveProperty("reorder")
      .toEqualTypeOf<string[] | undefined>();
  });

  it("supports page and document changes", () => {
    expectTypeOf<SketchDocumentChange>()
      .toHaveProperty("page")
      .toEqualTypeOf<
        { width?: number; height?: number } | undefined
      >();
  });
});
