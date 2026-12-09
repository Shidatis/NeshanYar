import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { textDefinition } from "../../../items/text/definition";
import SketchTextGraphic from "./SketchTextGraphic";
import SketchFontCoverageNotice from "./SketchFontCoverageNotice";
const state = vi.hoisted(() => ({ coverage: { status: "ready", missing: ["y", "s"] } }));
vi.mock("./useFontCoverage", () => ({ useFontCoverage: () => state.coverage }));
const item = { ...textDefinition.create({ id: "text", center: { x: 100, y: 100 } }), text: "سلام ys", fontFamily: "B Arabic Style", fill: "#123456" };
beforeEach(() => { state.coverage = { status: "ready", missing: ["y", "s"] }; });
describe("font coverage preview", () => {
  it("renders markers, retains source text and gives an immediate warning", () => {
    const html = renderToStaticMarkup(<SketchTextGraphic item={item} />);
    expect(html).toContain("��");
    expect(html).not.toContain("سلام ys");
    expect(item.text).toBe("سلام ys");
    expect(renderToStaticMarkup(<SketchFontCoverageNotice item={item} />)).toContain("2 نویسه");
  });
  it("restores the original display after selecting a supporting font", () => {
    state.coverage = { status: "ready", missing: [] };
    expect(renderToStaticMarkup(<SketchTextGraphic item={item} />)).toContain("سلام ys");
    expect(renderToStaticMarkup(<SketchFontCoverageNotice item={item} />)).toBe("");
  });
  it("never paints unverified browser fallback while loading", () => {
    state.coverage = { status: "loading", missing: [] };
    const html = renderToStaticMarkup(<SketchTextGraphic item={item} />);
    expect(html).not.toContain("<text");
    expect(html).toContain('data-font-coverage="loading"');
  });
});
