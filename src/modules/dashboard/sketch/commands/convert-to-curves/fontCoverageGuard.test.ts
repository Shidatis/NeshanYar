import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  createText: vi.fn(),
  font: { charToGlyphIndex: (character: string) => character === "y" ? 0 : 1 },
}));
vi.mock("../../domain/text/curves/vectorRuntime", () => ({ loadOpenType: async () => ({}), loadHarfBuzz: async () => ({}) }));
vi.mock("../../domain/text/curves/fontLoader", () => ({ loadFont: async () => ({ buffer: new ArrayBuffer(0), font: mocks.font }) }));
vi.mock("../export/designNextRuntime", () => ({ loadDesignNextExport: async () => ({
  DesignVector: { registerCustomFont: vi.fn(), loadFont: async () => mocks.font },
  DesignText: { create: mocks.createText },
}) }));
import { designNextTextToVectorItem } from "./designNextTextToCurves";
import { textDefinition } from "../../items/text/definition";
describe("conversion coverage guard", () => {
  it("rejects unsupported text before shaping or changing the item", async () => {
    const item = { ...textDefinition.create({ id: "text", center: { x: 0, y: 0 } }), text: "sky", fontFamily: "B Arabic Style" };
    await expect(designNextTextToVectorItem(item)).rejects.toThrow("1 نویسه");
    expect(mocks.createText).not.toHaveBeenCalled();
    expect(item.text).toBe("sky");
    expect(item.type).toBe("text");
  });
});
