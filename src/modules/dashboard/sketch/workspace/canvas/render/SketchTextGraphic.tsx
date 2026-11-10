"use client";

import {
  getParagraphFrame,
  layoutText,
  resolveTextFontFamilyCss,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import { buildFillRuns } from "@/modules/dashboard/sketch/domain/text/charFills";

/**
 * DesignNext outside text stroke (render/designs-paint.js 564-581):
 * paint-order "stroke fill" with twice the stroke width, so only the outer
 * half shows. Hairline stays 1 CSS px.
 */
export function getTextStrokeProps(item: Pick<TextItem, "stroke">) {
  const stroke = item.stroke;
  if (!stroke || !(stroke.width > 0 || stroke.mode === "hairline")) {
    return { stroke: "none" as const };
  }
  const hairline = stroke.mode === "hairline";
  return {
    stroke: stroke.color,
    strokeWidth: hairline ? 1 : stroke.width * 2,
    strokeLinejoin: stroke.join,
    strokeMiterlimit: stroke.miterLimit,
    paintOrder: "stroke fill" as const,
    vectorEffect: hairline ? ("non-scaling-stroke" as const) : undefined,
  };
}

function clipIdFor(id: string): string {
  return `sketch-text-clip-${id.replace(/[^A-Za-z0-9_-]/g, "_")}`;
}

/**
 * SVG preview of a text item (Stage 40-D). Same layout as hit test / bounds
 * / editor (domain/text/textMetrics): every visual line right aligned in the
 * box (DesignNext glyph layout), each line with its own direction, a tspan
 * per same-color run of charFills (one color per grapheme cluster), a
 * Paragraph clipped to its frame (lines below the frame are not drawn).
 * Stage 40-E: each line sits on its real-font baseline (layout.entries
 * [].baseline), Paragraph lines inside the DesignNext 11 x 7 inset.
 *
 * This is the browser's own font shaping, NOT the DesignNext glyph engine
 * (opentype.js + HarfBuzz paths); see the Stage 40-D report for differences.
 */
const SketchTextGraphic = ({ item }: { item: TextItem }) => {
  if (item.text.trim().length === 0) return null;

  const layout = layoutText(item);
  const frame = getParagraphFrame(item);
  const { a, b, c, d, e, f } = item.transform;
  const clipId = frame ? clipIdFor(item.id) : undefined;
  const fontFamily = resolveTextFontFamilyCss(item.fontFamily);
  const strokeProps = getTextStrokeProps(item);

  return (
    <g
      data-sketch-text-item={item.id}
      data-text-mode={layout.mode}
      data-text-overflow={layout.overflow ? "" : undefined}
      transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}
      // Canvas text is artwork, not page text: a double click selects the
      // item (Sketch overlay), never the browser's character highlight.
      style={{ userSelect: "none", WebkitUserSelect: "none" }}
    >
      {frame && (
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={frame.width} height={frame.height} />
          </clipPath>
        </defs>
      )}
      <g clipPath={clipId ? `url(#${clipId})` : undefined}>
        {layout.entries.map((line, index) => {
          // Paragraph: trailing spaces never shift the right-aligned line.
          const text = frame ? line.text.replace(/[ \t\u00a0]+$/, "") : line.text;
          if (!line.visible || text.trim().length === 0) return null;
          const runs = buildFillRuns(text, line.start, item.charFills, item.fill);
          const rtl = line.direction === "rtl";

          return (
            <text
              key={index}
              // Stage 40-E: alphabetic baseline from the real font metrics
              // (same CSS line model as the inline textarea).
              x={layout.anchorX}
              y={line.baseline}
              direction={rtl ? "rtl" : "ltr"}
              // Right aligned: start of an RTL line / end of an LTR line.
              textAnchor={rtl ? "start" : "end"}
              fontFamily={fontFamily}
              fontSize={item.fontSize}
              letterSpacing={item.letterSpacing}
              // Unhinted advances scale linearly with zoom, so the measured
              // box (svgTextMeasurer, same attribute) matches at any zoom.
              textRendering="geometricPrecision"
              xmlSpace="preserve"
              style={{ whiteSpace: "pre" }}
              fill={item.fill ?? "none"}
              {...strokeProps}
            >
              {runs.length === 1 && runs[0].fill === item.fill
                ? runs[0].text
                : runs.map((run) => (
                    <tspan key={run.start} fill={run.fill ?? "none"}>
                      {run.text}
                    </tspan>
                  ))}
            </text>
          );
        })}
      </g>
    </g>
  );
};

export default SketchTextGraphic;
