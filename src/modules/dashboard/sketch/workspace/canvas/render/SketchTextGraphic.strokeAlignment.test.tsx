import { vi } from "vitest";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import type { TextItem } from "@/modules/dashboard/sketch/domain/documents";
import { textDefinition } from "@/modules/dashboard/sketch/items/text/definition";
import SketchTextGraphic from "./SketchTextGraphic";

function makeText(position: "inside" | "outside"): TextItem {
  return {
    ...(textDefinition.create({
      id: "test-text",
      center: { x: 100, y: 100 },
    }) as TextItem),
    text: "سلام Test",
    fill: null,
    stroke: {
      color: "#ff0000",
      width: 6,
      join: "miter",
      miterLimit: 4,
      position,
      mode: "normal",
    },
  };
}

describe("Text Stroke Alignment", () => {
  it("uses glyph clipping for inside", () => {
    const html = renderToStaticMarkup(
      <SketchTextGraphic item={makeText("inside")} />,
    );

    expect(html).toContain("<clipPath");
    expect(html).toContain("text-glyph-");
    expect(html).toContain('stroke-width="12"');
    expect(html).not.toContain("text-outside-");
    expect(html.indexOf('data-text-paint-layer="fill"')).toBeLessThan(
      html.indexOf('data-text-paint-layer="stroke"'),
    );
  });

  it("uses an inverse glyph mask for outside", () => {
    const html = renderToStaticMarkup(
      <SketchTextGraphic item={makeText("outside")} />,
    );

    expect(html).toContain("<mask");
    expect(html).toContain("text-outside-");
    expect(html).toContain('stroke-width="12"');
    expect(html).not.toContain("text-glyph-");
  });

  it("keeps paragraph frame clipping", () => {
    const html = renderToStaticMarkup(
      <SketchTextGraphic
        item={{
          ...makeText("outside"),
          mode: "paragraph",
          frame: { width: 200, height: 100 },
        }}
      />,
    );

    expect(html).toContain("text-frame-");
    expect(html).toContain('width="200"');
    expect(html).toContain('height="100"');
  });
});

// These geometry tests use a font whose coverage has already been checked.
vi.mock("@/modules/dashboard/sketch/workspace/canvas/render/useFontCoverage", () => ({ useFontCoverage: () => ({ status: "ready", missing: [] }) }));
