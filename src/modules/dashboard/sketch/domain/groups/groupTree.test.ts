import { describe, expect, it } from "vitest";
import type { SketchItem } from "../documents";
import { createItemVisibilityResolver } from "./groupTree";

const item = (id: string, type = "rectangle", parentId: string | null = null, visible = true) =>
  ({ id, type, parentId, visible }) as SketchItem;

describe("document visibility resolver", () => {
  it("respects every ancestor's visibility regardless of item order", () => {
    const resolve = createItemVisibilityResolver([
      item("visible-child", "rectangle", "shown"),
      item("hidden-child", "rectangle", "nested"),
      item("nested", "group", "hidden"),
      item("shown", "group"), item("hidden", "group", null, false),
      item("own-hidden", "rectangle", "shown", false),
    ]);
    expect(resolve("visible-child")).toBe(true);
    expect(resolve("hidden-child")).toBe(false);
    expect(resolve("nested")).toBe(false);
    expect(resolve("own-hidden")).toBe(false);
  });
  it("rejects missing parents, non-group parents, and cycles", () => {
    const resolve = createItemVisibilityResolver([
      item("orphan", "rectangle", "missing"),
      item("shape"), item("invalid-child", "rectangle", "shape"),
      item("a", "group", "b"), item("b", "group", "a"),
      item("cycle-child", "rectangle", "a"),
    ]);
    for (const id of ["missing", "orphan", "invalid-child", "a", "b", "cycle-child"]) expect(resolve(id)).toBe(false);
    expect(resolve("shape")).toBe(true);
  });
  it("reflects visibility changes in a new document without changing the previous resolver", () => {
    const before = [item("group", "group"), item("child", "rectangle", "group")];
    const oldResolver = createItemVisibilityResolver(before);
    const nextResolver = createItemVisibilityResolver([{ ...before[0], visible: false }, before[1]]);
    expect(oldResolver("child")).toBe(true);
    expect(nextResolver("child")).toBe(false);
  });
});
