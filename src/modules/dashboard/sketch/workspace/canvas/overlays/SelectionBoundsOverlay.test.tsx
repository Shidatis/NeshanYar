import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import SelectionBoundsOverlay, {
  getResizeCursor,
} from "./SelectionBoundsOverlay";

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

  it("renders exactly eight corner handles", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    const matches = markup.match(/data-resize-handle="/g);

    expect(matches).toHaveLength(8);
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

    expect(matches).toHaveLength(8);
  });

  it("keeps the bounding box non-interactive", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain(
      'data-selection-overlay="true" pointer-events="none"',
    );
  });
  it("renders directional resize cursors", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect((markup.match(/cursor:nwse-resize/g) ?? []).length).toBe(2);

    expect((markup.match(/cursor:nesw-resize/g) ?? []).length).toBe(2);
  });

  it("resolves the correct cursor for each handle", () => {
    expect(getResizeCursor("top-left")).toBe("nwse-resize");

    expect(getResizeCursor("top-right")).toBe("nesw-resize");

    expect(getResizeCursor("bottom-left")).toBe("nesw-resize");

    expect(getResizeCursor("bottom-right")).toBe("nwse-resize");
  });

  it("clears resize cursor when no handle is active", () => {
    expect(getResizeCursor(null)).toBeUndefined();
  });

  it.each([
    ["top", 246, 196],
    ["right", 396, 271],
    ["bottom", 246, 346],
    ["left", 96, 271],
  ] as const)("positions %s side handle correctly", (handle, x, y) => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect(markup).toContain(
      `data-resize-handle="${handle}" x="${x}" y="${y}"`,
    );
  });

  it("renders correct cursors for side handles", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );

    expect((markup.match(/cursor:ew-resize/g) ?? []).length).toBe(2);

    expect((markup.match(/cursor:ns-resize/g) ?? []).length).toBe(2);

    expect(getResizeCursor("left")).toBe("ew-resize");

    expect(getResizeCursor("top")).toBe("ns-resize");
  });

  it("renders four rotation handles in rotate mode", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    expect((markup.match(/data-rotation-handle="/g) ?? []).length).toBe(4);

    expect(markup).not.toContain('data-resize-handle="');
  });

  it("renders rotation pivot at selection center", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    // Rotation center container
    expect(markup).toContain('data-rotation-center="true"');

    // Outer pivot circle
    expect(markup).toContain('data-rotation-pivot="true" cx="250" cy="275"');

    // Inner pivot dot
    expect(markup).toMatch(/<circle[^>]*cx="250"[^>]*cy="275"[^>]*r="2\.5"/);

    // Rotation handles should not capture
    // pointer events yet.
    expect(markup).toContain('data-rotation-handle="top-left"');

    expect(markup).not.toContain('data-resize-handle="');
  });

  it("renders four directional rotation arrows", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    const handles = ["top-left", "top-right", "bottom-left", "bottom-right"];

    for (const handle of handles) {
      expect(markup).toContain(`data-rotation-handle="${handle}"`);
    }

    expect((markup.match(/data-rotation-handle="/g) ?? []).length).toBe(4);
  });

  it("orients rotation arrows at each corner", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    expect(markup).toContain("translate(100 200) rotate(0)");

    expect(markup).toContain("translate(400 200) rotate(90)");

    expect(markup).toContain("translate(400 350) rotate(180)");

    expect(markup).toContain("translate(100 350) rotate(270)");
  });

  it("uses curved arrows without displaying skew handles", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    expect((markup.match(/A 14 14 0 0 1 -6 -20/g) ?? []).length).toBe(4);

    expect(markup).not.toContain('data-resize-handle="');

    expect(markup).not.toContain('data-skew-handle="');

    expect(markup).toContain('data-rotation-center="true"');
  });

  it("renders four interactive rotation hit targets", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    const handles = ["top-left", "top-right", "bottom-left", "bottom-right"];

    for (const handle of handles) {
      expect(markup).toContain(`data-rotation-hit-target="${handle}"`);
    }

    expect((markup.match(/data-rotation-hit-target="/g) ?? []).length).toBe(4);

    expect(
      (
        markup.match(
          /data-rotation-hit-target="[^"]+"[^>]*pointer-events="all"/g,
        ) ?? []
      ).length,
    ).toBe(4);
  });

  it("keeps rotation pivot non-interactive", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" />,
    );

    expect(markup).toContain(
      'data-rotation-center="true" pointer-events="none"',
    );

    expect(markup).toContain('data-rotation-pivot="true"');

    expect(markup).not.toContain('data-resize-handle="');
  });

  it("keeps resize handles at eight screen pixels", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay
        bounds={bounds}
        mode="resize"
        screenScale={0.5}
      />,
    );

    expect(markup).toContain(
      'data-resize-handle="top-left" x="92" y="192" width="16" height="16"',
    );
  });

  it("compensates rotation arrow size for zoom", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" screenScale={2} />,
    );

    expect(markup).toContain("translate(100 200) rotate(0) scale(0.5)");

    expect(markup).toContain("translate(400 350) rotate(180) scale(0.5)");
  });

  it("keeps the pivot centered while compensating its size", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} mode="rotate" screenScale={2} />,
    );

    expect(markup).toContain(
      'data-rotation-pivot="true" cx="250" cy="275" r="3.5"',
    );

    expect(markup).toContain('cx="250" cy="275" r="1.25"');
  });
});
