import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { expect, it } from "vitest";
import { cutDocument } from "./knife";
import { IDENTITY_MATRIX } from "../domain/documents";

import { predefinedShapePath } from "../tools/predefinedShapes";

function loadGeometry() {
  const context = createContext({
    self: { navigator: { userAgent: "test" } },
    console,
    setInterval: () => 0,
    clearInterval: () => {},
  });
  const load = (path: string) =>
    runInContext(readFileSync(path, "utf8"), context);
  load("public/lib/paper/paper-full.min.js");
  context.window = context;
  context.document = { createElement: () => [8, 8] };
  for (const name of [
    "geometry",
    "vector-fonts",
    "vector-shaping",
    "vector-path",
    "vector-boolean",
    "vector-stroke",
    "vector-weld",
    "vector-textpath",
    "vector",
  ]) {
    load(
      "src/modules/dashboard/sketch/lib/designnext-export/designs-" +
        name +
        ".js",
    );
  }
  const { paper, DesignVector: vector, DesignGeometry: geometry } = context;
  geometry.ensurePaper();
  return { paper, vector, geometry };
}

it("keeps a single shared project through geometry, cut, Weld, split and export outlines", () => {
  const { paper, vector, geometry } = loadGeometry();
  const project = paper.project;
  const d = "M0 0H100V100H0Z";
  for (let i = 0; i < 2; i++) {
    const result = cutDocument(
      paper,
      {
        id: "doc",
        name: "test",
        schemaVersion: 1,
        page: { width: 500, height: 500 },
        displayUnit: "cm",
        items: [
          {
            id: "glyph",
            type: "svg",
            markup: "<svg/>",
            viewBox: { x: 0, y: 0, width: 100, height: 100 },
            convertedFromText: true,
            vectorPaths: [{ d, fill: "#000" }],
            fill: "#000",
            stroke: null,
            visible: true,
            transform: IDENTITY_MATRIX,
          },
        ],
        customFonts: [],
      },
      [],
      { x: -1, y: 50 },
      { x: 101, y: 50 },
    );
    const pieces = result.change!.add!.map(({ item }) =>
      item.type === "svg" ? item.geometryPaths![0] : "",
    );
    const welded = vector.weldPathData(pieces, { strict: true });
    expect(geometry.getPathBounds(welded).height).toBeCloseTo(100);
    expect(
      vector.splitCompoundPath(welded + " M150 0H160V10H150Z", "nonzero"),
    ).toHaveLength(2);
    for (const width of [1, 0.03]) {
      const ring = vector.outlinePathForPosition(
        welded,
        width,
        "nonzero",
        { lineJoin: "miter", lineCap: "butt", miterLimit: 4 },
        "outside",
      );
      expect(ring?.d).toBeTruthy();
      expect(geometry.getPathBounds(ring.d).width).toBeCloseTo(
        100 + 2 * width,
        3,
      );
    }
    expect(paper.project === project).toBe(true);
    expect(paper.projects).toHaveLength(1);
  }
});

const sizes = [
  [180, 120],
  [100, 100],
  [500, 20],
  [10, 10],
  [2, 1],
  [148.234, 88.345],
  [2000, 600],
];
it.each(sizes)(
  "exports rounded rectangle outlines at %d × %d",
  (w, h) => {
    const { paper, vector, geometry } = loadGeometry();
    const d = predefinedShapePath("roundedRectangle", w, h);
    for (const scale of [1, 0.2, 10]) {
      for (const position of ["inside", "outside"]) {
        for (const width of [(0.2 * 96) / 25.4, 0.03, 4, 12]) {
          const localWidth = width / scale;
          const label = `${position}, scale ${scale}, width ${width}`;
          const ring = vector.outlinePathForPosition(
            d,
            localWidth,
            "nonzero",
            { lineJoin: "miter", lineCap: "butt", miterLimit: 4 },
            position,
          );
          expect(ring?.d, label).toBeTruthy();
          const bounds = geometry.getPathBounds(ring.d);
          const pad = position === "outside" ? localWidth : 0;
          const expected = {
            x: -pad,
            y: -pad,
            width: w + 2 * pad,
            height: h + 2 * pad,
          };
          for (const [key, value] of Object.entries(expected)) {
            expect(Math.abs(bounds[key] - value), label).toBeLessThan(0.02);
          }
          if (position === "outside" || 2 * localWidth < Math.min(w, h)) {
            const outline = new paper.CompoundPath({
              pathData: ring.d,
              insert: false,
            });
            expect(outline.contains([w / 2, h / 2]), label).toBe(false);
          }
          const world = geometry.transformPathData(
            ring.d,
            { a: 0, b: scale, c: -2, d: 0, e: 100, f: 12 },
            { decimals: 10, absolute: true },
          );
          const rotated = geometry.getPathBounds(world);
          expect(
            Math.abs(rotated.height / scale - expected.width),
            label,
          ).toBeLessThan(0.02);
          expect(
            Math.abs(rotated.width / 2 - expected.height),
            label,
          ).toBeLessThan(0.02);
        }
      }
    }
  },
  30000,
);
