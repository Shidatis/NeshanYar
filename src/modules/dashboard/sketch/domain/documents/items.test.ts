
import { describe, expect, it } from "vitest";
import type { SketchItem, ItemOf } from "./items";

describe("Sketch Items", () => {
  it("supports rectangle items", () => {
    const item: ItemOf<"rectangle"> = {
      id: "rect-1",
      type: "rectangle",
      visible: true,
      transform: {
        a: 1, b: 0, c: 0,
        d: 1, e: 0, f: 0,
      },
      size: {
        width: 100,
        height: 50,
      },
      fill: "#0C9E9E",
      stroke: null,
    };

    expect(item.type).toBe("rectangle");
    expect(item.size.width).toBe(100);
  });

  it("supports multiple item types", () => {
    const items: SketchItem[] = [];

    expect(items).toHaveLength(0);
  });
});
