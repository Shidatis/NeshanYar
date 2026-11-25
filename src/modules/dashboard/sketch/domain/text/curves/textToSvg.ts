import type { TextItem } from "../textMetrics";
import type { StyledGlyphOutline, TextOutlineResult } from "./textOutlines";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function formatNumber(value: number): string {
  return String(Number(value.toFixed(6)));
}

function strokeAttrs(stroke: StyledGlyphOutline["stroke"]): string {
  if (!stroke || stroke.color.toLowerCase() === "none" || stroke.width <= 0) {
    return `stroke="none"`;
  }

  const isHairline = stroke.mode === "hairline";

  return [
    `stroke="${escapeXml(stroke.color)}"`,
    `stroke-width="${formatNumber(isHairline ? 2 : stroke.width * 2)}"`,
    `stroke-linejoin="${stroke.join}"`,
    `stroke-miterlimit="${formatNumber(stroke.miterLimit)}"`,
    isHairline ? `vector-effect="non-scaling-stroke"` : "",
  ]
    .filter(Boolean)
    .join(" ");
}
function fillAttrs(fill: StyledGlyphOutline["fill"]): string {
  if (!fill) {
    return `fill="none"`;
  }

  return `fill="${escapeXml(fill)}"`;
}

type SvgChunk = {
  key: string;
  fill: StyledGlyphOutline["fill"];
  stroke: StyledGlyphOutline["stroke"];
  paths: string[];
};

function chunkKey(glyph: StyledGlyphOutline): string {
  return JSON.stringify({
    fill: glyph.fill,
    stroke: glyph.stroke,
  });
}

function buildStyledChunks(outlines: StyledGlyphOutline[]): SvgChunk[] {
  const chunks: SvgChunk[] = [];

  for (const glyph of outlines) {
    const key = chunkKey(glyph);
    const last = chunks.at(-1);

    if (last && last.key === key) {
      last.paths.push(glyph.d);
      continue;
    }

    chunks.push({
      key,
      fill: glyph.fill,
      stroke: glyph.stroke,
      paths: [glyph.d],
    });
  }

  return chunks;
}

export type TextSvgResult = {
  svg: string;
  viewBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

export function textOutlinesToSvg(
  item: TextItem,
  result: TextOutlineResult,
): TextSvgResult {
  const frame = result.frame;

  const viewBoxX = 0;
  const viewBoxY = 0;
  const viewBoxWidth = frame ? frame.width : result.width;
  const viewBoxHeight = frame ? frame.height : result.height;

  const chunks = buildStyledChunks(result.outlines);

  const geometry = result.outlines
    .map((glyph) => `<path d="${glyph.d}" fill="black"/>`)
    .join("");

  const prefix = `curves-${item.id}`;

  const insideId = `${prefix}-inside`;
  const outsideId = `${prefix}-outside`;
  const frameId = `${prefix}-frame`;

  const fillLayer = chunks
    .map((chunk) => {
      const d = chunk.paths.join(" ");

      return `<path ${fillAttrs(chunk.fill)} stroke="none" d="${d}"/>`;
    })
    .join("");

  const stroke = item.stroke;

  const hasStroke =
    stroke && stroke.width > 0 && stroke.color.toLowerCase() !== "none";

  const strokeLayer = hasStroke
    ? `<path
       d="${result.outlines.map((glyph) => glyph.d).join(" ")}"
       fill="none"
       ${strokeAttrs(stroke)}
       ${
         stroke.position === "inside"
           ? `clip-path="url(#${insideId})"`
           : `mask="url(#${outsideId})"`
       }
     />`
    : "";

  const defs = `
  <defs>
    <clipPath id="${insideId}"
      clipPathUnits="userSpaceOnUse">
      ${geometry}
    </clipPath>

    <mask id="${outsideId}"
      maskUnits="objectBoundingBox"
      maskContentUnits="userSpaceOnUse"
      x="-1000%"
      y="-1000%"
      width="2100%"
      height="2100%"
      mask-type="luminance">

      <rect
        x="-1000000"
        y="-1000000"
        width="2000000"
        height="2000000"
        fill="white"
      />

      ${geometry}
    </mask>

    ${
      frame
        ? `<clipPath id="${frameId}">
             <rect
               x="0"
               y="0"
               width="${frame.width}"
               height="${frame.height}"
             />
           </clipPath>`
        : ""
    }
  </defs>
`;

  const svg = [
    `<svg
    xmlns="http://www.w3.org/2000/svg"
    overflow="visible"
    viewBox="${formatNumber(viewBoxX)} ${formatNumber(viewBoxY)} ${formatNumber(viewBoxWidth)} ${formatNumber(viewBoxHeight)}"
  >`,
    defs,
    frame ? `<g clip-path="url(#${frameId})">` : `<g>`,
    fillLayer,
    strokeLayer,
    `</g>`,
    `</svg>`,
  ].join("");

  return {
    svg,
    viewBox: {
      x: viewBoxX,
      y: viewBoxY,
      width: viewBoxWidth,
      height: viewBoxHeight,
    },
  };
}
