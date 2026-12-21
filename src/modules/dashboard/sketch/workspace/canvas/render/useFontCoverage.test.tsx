import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { useFontCoverage } from "./useFontCoverage";

vi.mock("../../../domain/text/curves/fontLoader", () => ({
  getLoadedFont: (family: string) =>
    family === "ready-font"
      ? {
          font: {
            charToGlyphIndex: (character: string) =>
              character === "y" ? 0 : 1,
          },
        }
      : undefined,
  loadFont: vi.fn(),
}));

function Coverage({
  text,
  family = "ready-font",
}: {
  text: string;
  family?: string;
}) {
  const result = useFontCoverage(text, family);
  return <span data-status={result.status}>{result.missing.join("")}</span>;
}

describe("immediate coverage for loaded fonts", () => {
  it("returns coverage on the first render, including newly typed characters", () => {
    expect(renderToStaticMarkup(<Coverage text="سلام" />)).toContain(
      'data-status="ready"',
    );
    expect(renderToStaticMarkup(<Coverage text="سلام y" />)).toContain(
      'data-status="ready">y',
    );
  });
  it("does not reuse another font's coverage while a new font loads", () => {
    expect(
      renderToStaticMarkup(<Coverage text="y" family="new-font" />),
    ).toContain('data-status="loading"');
  });
  it("does not wait for a font for empty text", () => {
    expect(
      renderToStaticMarkup(<Coverage text="" family="new-font" />),
    ).toContain('data-status="ready"');
  });
});
