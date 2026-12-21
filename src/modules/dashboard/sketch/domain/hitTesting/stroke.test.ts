import { describe, expect, it } from "vitest";
import type { SketchItem } from "../documents";
import { scaleMatrix, translationMatrix } from "../transform/matrix";
import { hitTestItem } from "./hitTestDocument";

const stroke = {
  color: "#000000",
  width: 10,
  join: "miter" as const,
  miterLimit: 4,
  position: "outside" as const,
  mode: "normal" as const,
};

function rectangle(): Extract<SketchItem, { type: "rectangle" }> {
  return {
    id: "rectangle", type: "rectangle", visible: true,
    size: { width: 100, height: 60 },
    transform: translationMatrix(0, 0),
    fill: null, stroke,
  } as Extract<SketchItem, { type: "rectangle" }>;
}

describe("E-42-D: outside stroke hit testing", () => {
  it("selects the painted outside band, not its enclosing bounding box", () => {
    const item = rectangle();
    expect(hitTestItem(item, { x: -5, y: 30 })).toBe(true);
    expect(hitTestItem(item, { x: -15, y: 30 })).toBe(false);
    expect(hitTestItem(item, { x: -8, y: -8 })).toBe(true); // miter corner
    expect(hitTestItem(item, { x: -15, y: -15 })).toBe(false);
  });

  it("keeps inside selectability via existing Treat as Filled geometry", () => {
    const item = { ...rectangle(), stroke: { ...stroke, position: "inside" as const } };
    expect(hitTestItem(item, { x: 0, y: 30 })).toBe(true);
    expect(hitTestItem(item, { x: -5, y: 30 })).toBe(false);
  });

  it("uses document-space width after a nonuniform resize", () => {
    const item = { ...rectangle(), transform: scaleMatrix(2, 0.5) };
    expect(hitTestItem(item, { x: -8, y: 15 })).toBe(true);
    expect(hitTestItem(item, { x: -12, y: 15 })).toBe(false);
  });

  it("uses screen-space one-pixel hairline at any zoom", () => {
    const item = { ...rectangle(), stroke: { ...stroke, mode: "hairline" as const } };
    expect(hitTestItem(item, { x: -1.5, y: 30 }, 0.5)).toBe(true);
    expect(hitTestItem(item, { x: -1.5, y: 30 }, 2)).toBe(false);
  });

  it("does not select outside ink when stroke is absent", () => {
    expect(hitTestItem({ ...rectangle(), stroke: null }, { x: -5, y: 30 })).toBe(false);
  });
});
