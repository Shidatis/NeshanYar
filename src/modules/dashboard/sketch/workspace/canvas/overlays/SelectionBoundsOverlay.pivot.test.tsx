import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import SelectionBoundsOverlay from "./SelectionBoundsOverlay";

// T-151: the pivot is an independent input, not the bbox center.
describe("SelectionBoundsOverlay pivot (T-151)", () => {
  const pivot = { x: 222.5, y: 333.25 };

  it("draws the pivot at the supplied point, whatever the bbox", () => {
    for (const bounds of [
      { x: 100, y: 200, width: 300, height: 150 },
      { x: 90, y: 180, width: 410, height: 260 },
    ]) {
      const markup = renderToStaticMarkup(
        <SelectionBoundsOverlay bounds={bounds} pivot={pivot} mode="rotate" />,
      );
      expect(markup).toContain('data-rotation-pivot="true" cx="222.5" cy="333.25"');
    }
  });

  it("falls back to the bbox center without a pivot", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={{ x: 100, y: 200, width: 300, height: 150 }} mode="rotate" />,
    );
    expect(markup).toContain('data-rotation-pivot="true" cx="250" cy="275"');
  });
});