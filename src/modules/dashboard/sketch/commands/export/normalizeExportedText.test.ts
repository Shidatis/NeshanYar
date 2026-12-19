import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { normalizeExportedText } from "./normalizeExportedText";

it("keeps a glyph dot closed without zero length joins", () => {
  const paper = runInNewContext(
    readFileSync("public/lib/paper/paper-full.min.js", "utf8") + ";paper",
    {
      self: { navigator: { userAgent: "test" } },
      setInterval: () => 0,
      clearInterval: () => {},
    },
  );
  paper.setup([1, 1]);
  const d =
    "M225632.774,44519.29l0,0c0,421.9 -147.2,782.3 -441.6,1081.1c-294.4,298.8 -652.6,448.2 -1074.5,448.2l0,0c-421.8,0 -777.8,-149.4 -1067.8,-448.2c-290.1,-298.8 -435.1,-659.2 -435.1,-1081.1l0,0c0,-413 147.2,-766.8 441.6,-1061.2c294.5,-294.5 648.2,-441.7 1061.3,-441.7l0,0c421.9,0 780.1,145 1074.5,435.1c294.4,290 441.6,646 441.6,1067.8z";
  const tag = `<path d="${d}"/>`;
  expect(normalizeExportedText(tag)).toBe(tag);
  const fixed = normalizeExportedText(
    `<g data-sketch-text-object="true">${tag}</g>`,
  );
  const before = new paper.CompoundPath(d);
  const after = new paper.CompoundPath(fixed.match(/ d="([^"]+)"/)![1]);
  expect(before.getIntersections().length).toBeGreaterThan(0);
  expect(after.getIntersections()).toHaveLength(0);
  expect(after.area).toBeCloseTo(before.area, 4);
  expect(normalizeExportedText(fixed)).toBe(fixed);
});
