import { describe, expect, it } from "vitest";
import type { SketchItem } from "../../domain/documents";
import { cloneItems } from "../../domain/documents/cloneItems";
import { getPasteTranslation } from "./pastePosition";

function rect(id: string, x: number, y: number, rotated = false): SketchItem {
  return { id, type: "rectangle", visible: true, size: { width: 40, height: 20 },
    transform: { a: rotated ? 0 : 1, b: rotated ? 1 : 0, c: rotated ? -1 : 0, d: rotated ? 0 : 1, e: x, f: y },
  } as SketchItem;
}

describe("paste positioning", () => {
  it("centers a single shape", () => {
    expect(getPasteTranslation([rect("a", 10, 20)], { x: 100, y: 100 })).toEqual({ x: 70, y: 70 });
  });
  it("uses shared transformed bounds and preserves relative transforms", () => {
    const items = [rect("a", 10, 20), rect("b", 100, 60, true)];
    const delta = getPasteTranslation(items, { x: 200, y: 200 })!;
    expect(delta).toEqual({ x: 145, y: 140 });
    const copies = cloneItems(items, ["c", "d"], delta.x, delta.y);
    expect(copies[1].transform).toEqual({ ...items[1].transform, e: 245, f: 200 });
    expect(getPasteTranslation(copies, { x: 200, y: 200 })).toEqual({ x: 0, y: 0 });
    expect(items[1].transform.e).toBe(100);
  });
  it("rejects missing or invalid targets", () => {
    expect(getPasteTranslation([], { x: 0, y: 0 })).toBeNull();
    expect(getPasteTranslation([rect("a", 0, 0)], { x: NaN, y: 0 })).toBeNull();
  });
});
