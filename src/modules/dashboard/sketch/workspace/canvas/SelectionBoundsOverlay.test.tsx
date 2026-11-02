import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import SelectionBoundsOverlay from "./SelectionBoundsOverlay";

describe("SelectionBoundsOverlay", () => {
  const bounds = {
    x: 100,
    y: 200,
    width: 300,
    height: 150,
  };

  it("renders nothing without selection", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={null} />,
    );

    expect(markup).toBe("");
  });

  it("renders the selection bounding box", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain('data-selection-bounds="true"');

    expect(markup).toContain('data-selection-overlay="true"');
  });

  it("renders exactly four corner handles", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    const matches = markup.match(/data-resize-handle="/g);

    expect(matches).toHaveLength(4);
  });

  it.each([
    ["top-left", 96, 196],
    ["top-right", 396, 196],
    ["bottom-left", 96, 346],
    ["bottom-right", 396, 346],
  ] as const)("positions %s handle correctly", (handle, x, y) => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain(
      `data-resize-handle="${handle}" x="${x}" y="${y}"`,
    );
  });

  it("keeps handles independent from pointer events", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain('pointer-events="none"');
  });

  it("uses non-scaling selection stroke", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain('vector-effect="non-scaling-stroke"');
  });

  it("enables pointer events on resize handles", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    const matches = markup.match(/pointer-events="all"/g);

    expect(matches).toHaveLength(4);
  });

  it("keeps the bounding box non-interactive", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain(
      'data-selection-overlay="true" pointer-events="none"',
    );
  });
});
