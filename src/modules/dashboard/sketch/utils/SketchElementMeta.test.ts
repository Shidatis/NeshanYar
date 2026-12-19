import { expect, it } from "vitest";
import { ellipseDefinition } from "../items/ellipse/definition";
import { createPolygonItem } from "../items/polygon";
import { getSketchElementMeta } from "./SketchElementMeta";

const context = { id: "shape", center: { x: 0, y: 0 } };

it("identifies circles independently of their layer name and rotation", () => {
  const shape = ellipseDefinition.create(context);
  const rotated = { ...shape, name: "لوگو", transform: { ...shape.transform, a: 0, b: 1, c: -1, d: 0 } };
  expect(getSketchElementMeta(rotated, "layer").label).toBe("دایره");
  expect(getSketchElementMeta({ ...rotated, transform: { ...rotated.transform, b: 2 } }).label).toBe("بیضی");
});

it.each([
  [3, "مثلث"], [4, "لوزی"], [5, "پنج‌ضلعی"], [6, "شش‌ضلعی"], [8, "هشت‌ضلعی"],
] as const)("labels polygons with %i sides in both panels", (sides, label) => {
  const shape = createPolygonItem(context, sides);
  expect(getSketchElementMeta(shape, "layer").label).toBe(label);
  expect(getSketchElementMeta(shape, "settings").label).toBe(label);
});
