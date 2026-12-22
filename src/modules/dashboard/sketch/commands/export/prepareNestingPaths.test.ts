import { expect, it, vi } from "vitest";
import { loadGeometry } from "../loadTestGeometry";
import { normalizePathPaint } from "./normalizePathPaint";
import { prepareNestingPaths } from "./prepareNestingPaths";

const { paper, vector, geometry } = loadGeometry();
const runtime = { paper, DesignVector: vector, DesignGeometry: geometry };
it("reports both lobe areas without printing path data", () => {
  const table = vi.spyOn(console, "table").mockImplementation(() => {});
  try {
    expect(() => prepareNestingPaths(
      '<svg><path d="M0 0L1000 1000L0 1000L1000 0Z"/></svg>', runtime,
    )).toThrow();
    expect(table).toHaveBeenCalledWith([
      { "قطعه": 1, "مساحت (cm²)": 0.25 },
      { "قطعه": 2, "مساحت (cm²)": 0.25 },
    ]);
  } finally {
    table.mockRestore();
  }
});
const path = (d: string) =>
  normalizePathPaint(
    `<svg><path fill="none" stroke="#087C7C" stroke-width="1300" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.9;stroke-opacity:0.7" d="${d}"/></svg>`,
  );

it.each([
  "M115000,74400c25333.333,2266.667 50333.333,2266.667 75000,0c25333.333,-2266.667 54166.667,-2266.667 86500,0",
  "M51700,66700v-4100M45100,59500l6600,3100l6600,-3100",
  "M118000,82000c22000,2666.667 43333.333,2766.667 64000,300c22666.667,-2733.333 45333.333,-2833.333 68000,-300c8000,866.667 15333.333,966.667 22000,300",
])("converts ambiguous open stroke %s into a simple filled outline", (d) => {
  const original = paper.project;
  const marker = new paper.Path("M1 1L2 2");
  const result = prepareNestingPaths(path(d), runtime);
  expect(paper.project).toBe(original);
  expect(marker.isInserted()).toBe(true);
  marker.remove();
  expect(result).toContain(".fil1 {fill:#087C7C}");
  expect(result).toContain('<path class="fil1"');
  expect(result).toContain("opacity:0.9;fill-opacity:0.7");
  expect(result).not.toMatch(/<path[^>]*\s(?:fill|stroke)=/);
  const outline = new paper.CompoundPath(result.match(/ d="([^"]+)"/)![1]);
  expect(outline.children).toHaveLength(1);
  expect(outline.children[0].closed).toBe(true);
  expect(outline.getIntersections()).toHaveLength(0);
  outline.remove();
  expect(prepareNestingPaths(result, runtime)).toBe(result);
});
it("leaves ordinary strokes intact", () => {
  for (const d of [
    "M0 0L10000 0",
    "M0 0Q5000 4000 10000 0",
    "M0 0L5000 0L5000 5000Z",
  ]) {
    expect(prepareNestingPaths(path(d), runtime)).toBe(path(d));
  }
});
it("stops export for an unresolved crossing and restores the active project", () => {
  const original = paper.project;
  expect(() =>
    prepareNestingPaths(
      '<svg><path d="M0 0L100 100L0 100L100 0Z"/></svg>',
      runtime,
    ),
  ).toThrow("مسیر شماره 1");
  expect(paper.project).toBe(original);
});

it("reports each crossing in exported page coordinates", () => {
  const svg = '<svg><path d="M0 0L100 100L0 100L100 0Z"/><path d="M200 0L300 100L200 100L300 0Z"/></svg>';
  expect(() => prepareNestingPaths(svg, runtime)).toThrow(expect.objectContaining({
    issues: [
      expect.objectContaining({ index: 1, point: { x: 50, y: 50 } }),
      expect.objectContaining({ index: 2, point: { x: 250, y: 50 } }),
    ],
  }));
});
