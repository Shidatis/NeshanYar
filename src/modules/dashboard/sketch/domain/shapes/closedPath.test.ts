import { describe, expect, it } from "vitest";

import type { Point } from "@/modules/dashboard/sketch/domain/documents";

import { verticesToClosedPath } from "@/modules/dashboard/sketch/domain/shapes";

const triangle: readonly Point[] = [
  { x: 50, y: 0 },
  { x: 100, y: 100 },
  { x: 0, y: 100 },
];

describe("verticesToClosedPath", () => {
  it("uses the DesignNext path format", () => {
    expect(verticesToClosedPath(triangle)).toBe("M50,0 L100,100 L0,100 Z");
  });

  it("produces exactly one closed subpath", () => {
    const d = verticesToClosedPath(triangle);

    expect(d.match(/M/g)).toHaveLength(1);
    expect(d.match(/Z/g)).toHaveLength(1);
    expect(d.endsWith(" Z")).toBe(true);
    // No repeated closing vertex: Z closes back to the first point.
    expect(d.match(/L/g)).toHaveLength(triangle.length - 1);
  });

  it("keeps full precision and normalises -0", () => {
    const d = verticesToClosedPath([
      { x: -0, y: 0.1 + 0.2 },
      { x: 1 / 3, y: 2 },
      { x: 3, y: 1e-7 },
    ]);

    expect(d).toBe(`M0,${0.1 + 0.2} L${1 / 3},2 L3,1e-7 Z`);
  });

  it("rejects fewer than three vertices", () => {
    expect(() => verticesToClosedPath([])).toThrow(
      "At least three vertices are required",
    );
    expect(() => verticesToClosedPath(triangle.slice(0, 2))).toThrow(
      "At least three vertices are required",
    );
  });

  it("rejects non-finite or malformed points", () => {
    expect(() => verticesToClosedPath([...triangle, { x: NaN, y: 0 }])).toThrow(
      "Invalid point",
    );
    expect(() =>
      verticesToClosedPath([...triangle, { x: 0, y: Infinity }]),
    ).toThrow("Invalid point");
    expect(() =>
      verticesToClosedPath([...triangle, null as unknown as Point]),
    ).toThrow("Invalid point");
    expect(() =>
      verticesToClosedPath([...triangle, { x: "1", y: 2 } as unknown as Point]),
    ).toThrow("Invalid point");
  });

  it("does not mutate its input", () => {
    const input = structuredClone(triangle) as Point[];
    const before = structuredClone(input);

    verticesToClosedPath(Object.freeze(input.map((p) => Object.freeze(p))));

    expect(input).toEqual(before);
  });
});
