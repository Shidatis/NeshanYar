import { DOMParser } from "@xmldom/xmldom";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { inlineSvgText } from "./inlineSvgText";

afterEach(() => { vi.unstubAllGlobals(); });

it("renders Persian lettering in the canvas without a clipping image viewport", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  const markup = inlineSvgText(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="725 440 1550 300" overflow="visible" preserveAspectRatio="none">
    <g id="main-name"><text x="1500" y="670" fill="#e42307" stroke="#ffffff"
      stroke-width="32" stroke-dasharray="28 14" stroke-linecap="round"
      stroke-linejoin="round" paint-order="stroke fill"
      font-family="Vazirmatn, Tahoma, Arial, sans-serif" font-size="225"
      font-weight="bold" direction="rtl" unicode-bidi="plaintext"
      text-anchor="middle">لوازم یدکی رفیعی</text></g></svg>`);
  const result = renderToStaticMarkup(markup);
  expect(result).toContain("لوازم یدکی رفیعی");
  expect(result).toContain('stroke-dasharray="28 14"');
  expect(result).toContain('paint-order="stroke fill"');
  expect(result).toContain('font-family="Vazirmatn, Tahoma, Arial, sans-serif"');
  expect(result).not.toContain("<svg");
});

it("leaves complex or unsafe SVG in the isolated image renderer", () => {
  vi.stubGlobal("DOMParser", DOMParser);
  for (const body of ['<text onclick="x()">A</text>', '<text fill="url(#a)">A</text>', '<rect/><text>A</text>']) {
    expect(inlineSvgText(`<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`)).toBeNull();
  }
});
