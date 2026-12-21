import { describe, expect, it } from "vitest";
import type { SketchItem } from "../../domain/documents";
import { getGroupNames, nextGroupName } from "../../domain/groups/groupNames";
import { getLayerTree } from "./layerTree";

const items = [
  { id: "a", type: "rectangle", name: "نوشته", parentId: "inner" },
  { id: "inner", type: "group", name: "Group", parentId: "outer" },
  { id: "outer", type: "group", name: "گروه 3" },
] as SketchItem[];

describe("collapsible layer groups", () => {
  it("hides members until each parent is expanded", () => {
    expect(
      getLayerTree(items, new Set(), "").map((row) => row.item.id),
    ).toEqual(["outer"]);
    expect(
      getLayerTree(items, new Set(["outer"]), "").map((row) => row.item.id),
    ).toEqual(["outer", "inner"]);
    expect(
      getLayerTree(items, new Set(["outer", "inner"]), "").map(
        (row) => row.depth,
      ),
    ).toEqual([0, 1, 2]);
  });
  it("reveals matching members and their parents while searching", () => {
    expect(
      getLayerTree(items, new Set(), "نوشته").map((row) => row.item.id),
    ).toEqual(["outer", "inner", "a"]);
  });
  it("numbers legacy groups without colliding and preserves custom names", () => {
    expect(getGroupNames(items).get("inner")).toBe("گروه 1");
    expect(nextGroupName(items)).toBe("گروه 4");
    expect(getGroupNames([{ ...items[1], name: "لوگو" }]).get("inner")).toBe(
      "لوگو",
    );
  });
});
