import { afterEach, expect, it, vi } from "vitest";
import { DOMParser } from "@xmldom/xmldom";
import { designBrief, readDesignSvg } from "./design";
import type { SketchSession } from "../application/editor/SketchSession";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("does not export by default or fall back from empty selection", async () => {
  const session = {
    textEdit: { getSnapshot: () => null },
    documentStore: { getState: () => ({ getDocument: () => ({}) }) },
    editorStore: { getState: () => ({ selectedIds: [] }) },
  } as unknown as SketchSession;
  expect(await designBrief(session, " test ", "none")).toBe("test");
  await expect(designBrief(session, "test", "selection")).rejects.toThrow(
    "انتخاب",
  );
});

it("rejects active content and external references", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const wrap = (content: string) =>
    '<svg xmlns="http://www.w3.org/2000/svg"><rect/>' + content + "</svg>";
  for (const content of [
    "<script/>",
    '<path onclick="x"/>',
    '<rect fill="url(https://example.org)"/>',
    "<foreignObject/>",
  ])
    expect(() => readDesignSvg(wrap(content))).toThrow();
  expect(readDesignSvg(wrap(""))).toBe(wrap(""));
});

it("accepts Persian text sizing only on text and rejects malformed values", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg"><text xml:lang="fa" font-family="B Titr, serif" direction="rtl" text-anchor="start" textLength="1810" lengthAdjust="spacingAndGlyphs">هایپر آرین</text></svg>';
  expect(readDesignSvg(svg)).toBe(svg);
  for (const invalid of ["0", "-1", "Infinity", "20%", "bad"]) {
    expect(() => readDesignSvg(svg.replace("1810", invalid))).toThrow();
  }
  expect(() =>
    readDesignSvg(svg.replace("spacingAndGlyphs", "stretch")),
  ).toThrow();
  expect(() =>
    readDesignSvg(svg.replace('xml:lang="fa"', 'xml:lang="fa;"')),
  ).toThrow();
  expect(() =>
    readDesignSvg(
      svg.replace("<text ", "<rect ").replace("</text>", "</rect>"),
    ),
  ).toThrow();
});

it("accepts flat paths and polygons and rejects lines and gradient paints anywhere", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const wrap = (extra: string) =>
    '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0L10 10" stroke="#006B54" fill="none"/><g>' +
    extra +
    "</g></svg>";
  const flat = wrap('<polygon points="0,0 1,1 0,1" fill="#abc"/>');
  expect(readDesignSvg(flat)).toBe(flat);
  for (const extra of [
    '<line x2="1"/>',
    '<polyline points="0,0 1,1"/>',
    '<defs><linearGradient id="g"/></defs>',
    '<defs><radialGradient id="g"/></defs>',
    '<text fill="url(#g)">آرین</text>',
    '<rect stroke="url(#g)"/>',
  ])
    expect(() => readDesignSvg(wrap(extra))).toThrow();
});
