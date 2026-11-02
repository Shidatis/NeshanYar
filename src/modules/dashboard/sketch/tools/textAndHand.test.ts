import { describe, expect, it } from "vitest";

import {
  createItemRegistry,
  createToolRegistry,
} from "@/modules/dashboard/sketch/registry";

import { textDefinition } from "@/modules/dashboard/sketch/items/text";

import { textTool } from "@/modules/dashboard/sketch/tools/text";
import { handTool } from "@/modules/dashboard/sketch/tools/hand";

const context = {
  id: "text-1",
  center: {
    x: 200,
    y: 150,
  },
};

describe("Sketch Text and Hand Tools", () => {
  it("registers Text as an item", () => {
    const registry = createItemRegistry([textDefinition]);

    expect(registry.get("text")).toBe(textDefinition);
  });

  it("creates a TextItem", () => {
    const item = textDefinition.create(context);

    expect(item.id).toBe("text-1");
    expect(item.type).toBe("text");
    expect(item.text).toBe("متن");
    expect(item.mode).toBe("artistic");
  });

  it("initializes text appearance", () => {
    const item = textDefinition.create(context);

    expect(item.fontSize).toBe(32);
    expect(item.letterSpacing).toBe(0);
    expect(item.fill).toBe("#111");
    expect(item.stroke).toBeNull();
  });

  it("uses insertion coordinates", () => {
    const item = textDefinition.create(context);

    expect(item.transform.e).toBe(200);
    expect(item.transform.f).toBe(150);
  });

  it("registers both tools", () => {
    const registry = createToolRegistry([textTool, handTool]);

    expect(registry.has("text")).toBe(true);
    expect(registry.has("hand")).toBe(true);
  });

  it("creates text through the Text tool", () => {
    const item = textTool.createItem(context);

    expect(item.type).toBe("text");
    expect(item.id).toBe("text-1");
    expect(textTool.itemType).toBe("text");
  });

  it("defines Hand as an interaction tool", () => {
    expect(handTool.kind).toBe("interaction");
    expect(handTool.cursor).toBe("grab");
  });

  it("does not define Hand as an item type", () => {
    const registry = createItemRegistry([textDefinition]);

    expect(registry.getAll().map((item) => item.type)).toEqual(["text"]);

    expect(handTool.kind).not.toBe("create-item");
  });
});
