import { DOMParser } from "@xmldom/xmldom";
import { expect, it } from "vitest";
import { isPageRectangle } from "./assistantBackground";

it("accepts the Emperor export origin shift but not inset artwork", () => {
  for (const offset of [1, 10]) {
    const markup = `<path d="M${offset},${offset}h400000v200000h-400000z"/>`;
    const el = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
    expect(isPageRectangle(el as unknown as Element, { ...frame, height: 200000 })).toBe(offset === 1);
  }
});

const frame = { x: 0, y: 0, width: 400000, height: 120000 };
it.each([
  ['<path class="fil0" fill-rule="nonzero" d="M0,0h400000v120000h-400000z"/>', true],
  ['<rect width="400000" height="120000"/>', true],
  ['<rect width="100%" height="100%"/>', true],
  ['<rect width="400000" height="120000" rx="8"/>', false],
  ['<rect width="400000" height="120000" transform="translate(0 0)"/>', true],
  ['<rect width="200000" height="60000" transform="scale(2)"/>', true],
  ['<rect width="400000" height="120000" transform="translate(2 0)"/>', false],
  ['<path d="M0 0L400000 120000H0L400000 0Z"/>', false],
  ['<path d="M0 0H400000V120000H0ZM10 10h10v10z"/>', false],
] as const)("checks the assistant background geometry %s", (markup, expected) => {
  const el = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
  expect(isPageRectangle(el as unknown as Element, frame)).toBe(expected);
});
