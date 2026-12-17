"use client";

import { useFontCoverage } from "./useFontCoverage";
import TextGradientDef from "./TextGradientDef";
import { maskMissingCharacters, fontCoverageMessage } from "../../../domain/text/fontCoverage";
import { useId, useSyncExternalStore } from "react";

import {
  getParagraphFrame,
  layoutText,
  measureTextLocalBounds,
  resolveTextFontFamilyCss,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import { buildFillRuns } from "@/modules/dashboard/sketch/domain/text/charFills";
import { previewStrokeOpacity, usesPixelStroke } from "./canvasStroke";
import { localStrokeWidth } from "@/modules/dashboard/sketch/domain/transform/strokeScale";
import SketchVectorGraphic from "./SketchVectorGraphic";
import {
  getTextGlyphPreview,
  getTextGlyphPreviewVersion,
  subscribeTextGlyphPreview,
  textGlyphVectorItem,
} from "./textGlyphPreview";
import { MIN_ZOOM } from "@/modules/dashboard/sketch/application/viewport/viewport";
type Layer = "fill" | "glyph" | "stroke";

const SketchTextGraphic = ({
  item,
  zoom = 1,
}: {
  item: TextItem;
  zoom?: number;
}) => {
  const coverage = useFontCoverage(item.text, item.fontFamily);
  const displayText = (text: string) => maskMissingCharacters(text, coverage.missing);
  const uid = useId().replace(/:/g, "");
  // Stage 5: DesignNext paints text with its glyph layout (the Convert to
  // Curves geometry); SVG <text> is only the provisional rendering.
  useSyncExternalStore(
    subscribeTextGlyphPreview,
    getTextGlyphPreviewVersion,
    () => 0,
  );

  if (!item.text.trim()) return null;

  // Do not show browser fallback while the actual font coverage is unknown.
  if (coverage.status !== "ready") return <g data-sketch-text-item={item.id} data-font-coverage={coverage.status} />;
  const glyphs = coverage.missing.length ? null : getTextGlyphPreview(item);
  if (glyphs) {
    return (
      <g data-sketch-text-item={item.id}>
        <SketchVectorGraphic
          item={textGlyphVectorItem(item, glyphs)}
          zoom={zoom}
        />
      </g>
    );
  }

  const layout = layoutText(item);
  const gradient = item.charFills?.some(Boolean) ? undefined : item.textGradient;
  const frame = getParagraphFrame(item);
  const fontFamily = resolveTextFontFamilyCss(item.fontFamily);
  const { a, b, c, d, e, f } = item.transform;

  const stroke =
    item.stroke &&
    item.stroke.color.toLowerCase() !== "none" &&
    item.stroke.width > 0
      ? item.stroke
      : null;
  const isOpaqueFill = (fill: string | null | undefined) =>
    typeof fill === "string" && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(fill);

  const hasOpaqueFill =
    isOpaqueFill(item.fill) &&
    (item.charFills?.every((fill) => isOpaqueFill(fill ?? item.fill)) ?? true);

  const isOutsideStroke = stroke?.position === "outside";

  const needsOutsideMask = isOutsideStroke && !hasOpaqueFill;

  const renderStrokeBehindFill = isOutsideStroke && hasOpaqueFill;
  const frameClipId = `text-frame-${uid}`;
  const glyphClipId = `text-glyph-${uid}`;
  const outsideMaskId = `text-outside-${uid}`;

  const localBounds = measureTextLocalBounds(item) ?? {
    x: 0,
    y: 0,
    width: layout.width,
    height: layout.height,
  };

  const safeZoom = Math.max(zoom, MIN_ZOOM);

  const sumSquares = a * a + b * b + c * c + d * d;
  const determinant = a * d - b * c;

  const discriminant = Math.sqrt(
    Math.max(0, sumSquares ** 2 - 4 * determinant ** 2),
  );

  const minimumScale = Math.sqrt(Math.max(0, (sumSquares - discriminant) / 2));

  const pixelStroke = usesPixelStroke(stroke, safeZoom);

  const documentWidth = stroke ? (pixelStroke ? 1 / safeZoom : stroke.width) : 0;

  // Normal: DesignNext model (C-4-F stretch fix), width in LOCAL units
  // (width / hypot(a, b)) scaled by the text transform, identical to the
  // SVG export of the converted curves. Hairline: fixed CSS pixels.
  const localWidth = stroke
    ? localStrokeWidth(stroke.width, item.transform)
    : 0;

  const paintedStrokeWidth = stroke ? (pixelStroke ? 2 : localWidth * 2) : 0;

  const localReach = pixelStroke
    ? documentWidth / Math.max(minimumScale, 1e-6)
    : localWidth;

  const padding = stroke ? localReach * Math.max(2, stroke.miterLimit) + 4 : 0;

  const maskBounds = {
    x: localBounds.x - padding,
    y: localBounds.y - padding,
    width: localBounds.width + padding * 2,
    height: localBounds.height + padding * 2,
  };

  const renderLines = (layer: Layer) =>
    layout.entries.map((line, index) => {
      const text = frame ? line.text.replace(/[ \t\u00a0]+$/, "") : line.text;

      if (!line.visible || !text.trim()) return null;

      const rtl = line.direction === "rtl";

      const runs =
        layer === "fill"
          ? buildFillRuns(text, line.start, item.charFills, item.fill)
          : [];

      const strokeProps =
        layer === "stroke" && stroke
          ? {
              stroke: stroke.color,
              strokeOpacity: previewStrokeOpacity(stroke, safeZoom),
              strokeWidth: paintedStrokeWidth,
              strokeLinejoin: stroke.join,
              strokeMiterlimit: stroke.miterLimit,
              vectorEffect: pixelStroke
                ? ("non-scaling-stroke" as const)
                : undefined,
            }
          : { stroke: "none" as const };

      return (
        <text
          key={index}
          x={layout.anchorX}
          y={line.baseline}
          direction={rtl ? "rtl" : "ltr"}
          textAnchor={rtl ? "start" : "end"}
          fontFamily={fontFamily}
          fontSize={item.fontSize}
          letterSpacing={item.letterSpacing}
          textRendering="geometricPrecision"
          xmlSpace="preserve"
          style={{ whiteSpace: "pre" }}
          fill={
            layer === "fill"
              ? (gradient ? `url(#text-fill-${uid})` : item.fill ?? "none")
              : layer === "glyph"
                ? "#000"
                : "none"
          }
          {...strokeProps}
        >
          {layer !== "fill"
            ? displayText(text)
            : runs.length === 1 && runs[0].fill === item.fill
              ? displayText(runs[0].text)
              : runs.map((run) => (
                  <tspan key={run.start} fill={run.fill ?? "none"}>
                    {displayText(run.text)}
                  </tspan>
                ))}
        </text>
      );
    });

  return (
    <g
      data-sketch-text-item={item.id}
      data-font-coverage={coverage.missing.length ? "missing" : "ready"}
      data-text-mode={layout.mode}
      data-text-overflow={layout.overflow ? "" : undefined}
      transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      {coverage.missing.length > 0 && <title>{fontCoverageMessage(item.fontFamily, coverage.missing)}</title>}
      <defs>
        {gradient && <TextGradientDef id={`text-fill-${uid}`} paint={gradient} />}
        {frame && (
          <clipPath id={frameClipId}>
            <rect x={0} y={0} width={frame.width} height={frame.height} />
          </clipPath>
        )}

        {stroke?.position === "inside" && (
          <clipPath id={glyphClipId}>{renderLines("glyph")}</clipPath>
        )}

        {needsOutsideMask && (
          <mask
            id={outsideMaskId}
            maskUnits="userSpaceOnUse"
            maskContentUnits="userSpaceOnUse"
            x={maskBounds.x}
            y={maskBounds.y}
            width={maskBounds.width}
            height={maskBounds.height}
            style={{ maskType: "luminance" }}
          >
            <rect {...maskBounds} fill="white" />
            {renderLines("glyph")}
          </mask>
        )}
      </defs>

      <g clipPath={frame ? `url(#${frameClipId})` : undefined}>
        {stroke && renderStrokeBehindFill && (
          <g data-text-paint-layer="stroke">{renderLines("stroke")}</g>
        )}

        <g data-text-paint-layer="fill">{renderLines("fill")}</g>

        {stroke && !renderStrokeBehindFill && (
          <g
            data-text-paint-layer="stroke"
            clipPath={
              stroke.position === "inside" ? `url(#${glyphClipId})` : undefined
            }
            mask={needsOutsideMask ? `url(#${outsideMaskId})` : undefined}
          >
            {renderLines("stroke")}
          </g>
        )}
      </g>
    </g>
  );
};

export default SketchTextGraphic;
