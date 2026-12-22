import { compoundTextPaths } from "../convert-to-curves/compoundTextPaths";
import {
  isEditableVectorItem,
  type SketchDocument,
  type SketchItem,
  type Stroke,
} from "../../domain/documents";
import {
  getPolygonVertices,
  getStarVertices,
  verticesToClosedPath,
} from "../../domain/shapes";
import {
  expandGroupSelection,
  isItemEffectivelyVisible,
} from "../../domain/groups/groupTree";
import { getParagraphFrame, layoutText } from "../../domain/text/textMetrics";
import { buildFillRuns } from "../../domain/text/charFills";
import type { DesignNextBox } from "./designNextRuntime";
import { buildNativeGeometrySource } from "./nativeGeometrySource";
import { resolveSvgLocalBounds } from "../../domain/transform/svgBounds";
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("'", "&apos;");
const pathMarkup = (
  d: string,
  fill: string | null,
  rule = "nonzero",
  role?: "body" | "dot",
) =>
  `<path d="${escape(d)}" fill="${escape(fill ?? "none")}" fill-rule="${rule}"${role ? ` data-role="${role}"` : ""}/>`;

function localMarkup(item: SketchItem): {
  markup: string;
  stroke: Stroke | null;
} {
  if (isEditableVectorItem(item)) {
    const paths = item.convertedFromText
      ? compoundTextPaths(item.vectorPaths)
      : item.vectorPaths;
    const gradient = item.textGradient;
    let markup = paths
      .map((p) => pathMarkup(p.d, gradient && p.fill ? "url(#text-fill)" : p.fill, p.fillRule ?? "nonzero", p.role))
      .join("");
    if (gradient) {
      const b = resolveSvgLocalBounds(item);
      const stops = gradient.stops.map(s =>
        `<stop offset="${Number(s.offset)}" stop-color="${escape(s.color)}" stop-opacity="${Number(s.opacity)}"/>`
      ).join("");
      const tag = gradient.kind === "radial" ? "radialGradient" : "linearGradient";
      const coords = gradient.kind === "radial"
        ? `cx="${Number(gradient.cx)}" cy="${Number(gradient.cy)}" fx="${Number(gradient.fx)}" fy="${Number(gradient.fy)}" r="${Number(gradient.r)}" fr="${Number(gradient.fr)}"`
        : `x1="${Number(gradient.x1)}" y1="${Number(gradient.y1)}" x2="${Number(gradient.x2)}" y2="${Number(gradient.y2)}"`;
      markup = `<defs><${tag} id="text-fill" gradientUnits="userSpaceOnUse" gradientTransform="matrix(${b.width} 0 0 ${b.height} ${b.x} ${b.y})" ${coords}>${stops}</${tag}></defs>${markup}`;
    }
    if (item.clipFrame) {
      markup = `<defs><clipPath id="frame"><rect width="${item.clipFrame.width}" height="${item.clipFrame.height}"/></clipPath></defs><g clip-path="url(#frame)">${markup}</g>`;
    }
    return { markup, stroke: item.stroke };
  }
  switch (item.type) {
    case "rectangle":
      return {
        markup: `<rect
      width="${item.size.width}"
      height="${item.size.height}"
      fill="${escape(item.fill ?? "none")}"
      stroke="${escape(item.stroke?.color ?? "none")}"
      stroke-width="${item.stroke?.width ?? 0}"
    />`,
        stroke: item.stroke,
      };
    case "ellipse":
      return {
        markup: `<ellipse cx="${item.size.width / 2}" cy="${item.size.height / 2}" rx="${item.size.width / 2}" ry="${item.size.height / 2}" fill="${escape(item.fill ?? "none")}"/>`,
        stroke: item.stroke,
      };
    case "polygon":
      return {
        markup: pathMarkup(
          verticesToClosedPath(getPolygonVertices(item)),
          item.fill,
        ),
        stroke: item.stroke,
      };
    case "star":
      return {
        markup: pathMarkup(
          verticesToClosedPath(getStarVertices(item)),
          item.fill,
        ),
        stroke: item.stroke,
      };
    case "path":
      return {
        markup: pathMarkup(item.geometry.d, item.fill, item.geometry.fillRule),
        stroke: item.stroke,
      };
    case "text": {
      const layout = layoutText(item);
      const frame = getParagraphFrame(item);
      let markup = layout.entries
        .filter((line) => line.visible)
        .map((line) => {
          const text = frame
            ? line.text.replace(/[ \t\u00a0]+$/, "")
            : line.text;
          const runs = buildFillRuns(
            text,
            line.start,
            item.charFills,
            item.fill,
          );
          const content = runs
            .map(
              (run) =>
                `<tspan fill="${escape(run.fill ?? "none")}">${escape(run.text)}</tspan>`,
            )
            .join("");
          return `<text x="${layout.anchorX}" y="${line.baseline}" direction="${line.direction}" text-anchor="${line.direction === "rtl" ? "start" : "end"}" font-family="${escape(item.fontFamily)}" font-size="${item.fontSize}" letter-spacing="${item.letterSpacing}" xml:space="preserve" style="white-space:pre" fill="${escape(item.fill ?? "none")}">${content}</text>`;
        })
        .join("");
      if (frame) {
        markup = `<defs><clipPath id="frame"><rect width="${frame.width}" height="${frame.height}"/></clipPath></defs><g clip-path="url(#frame)">${markup}</g>`;
      }
      return { markup, stroke: item.stroke };
    }
    case "svg": {
      // Retain imported resources and paint. The item's local space is the
      // SVG user space (its viewBox maps 1:1, preserveAspectRatio none), so
      // the root <svg> becomes a plain <g> that keeps its inherited
      // presentation (style / class / fill ...): DesignNext then reads the
      // same elements, in the same user units, as for its own imported box.
      const parsed = new DOMParser().parseFromString(
        item.markup,
        "image/svg+xml",
      );
      const svg = parsed.documentElement;
      const group = parsed.createElementNS("http://www.w3.org/2000/svg", "g");
      for (const attr of Array.from(svg.attributes)) {
        if (
          !VIEWPORT_ATTRIBUTES.has(attr.name) &&
          !attr.name.startsWith("xmlns")
        ) {
          group.setAttribute(attr.name, attr.value);
        }
      }
      while (svg.firstChild) group.appendChild(svg.firstChild);
      return {
        markup: new XMLSerializer().serializeToString(group),
        stroke: null,
      };
    }
    default:
      return { markup: "", stroke: null };
  }
}

/** Root <svg> viewport attributes (not inherited presentation). */
const VIEWPORT_ATTRIBUTES = new Set([
  "x",
  "y",
  "width",
  "height",
  "viewBox",
  "preserveAspectRatio",
  "overflow",
  "version",
  "xml:space",
  "baseProfile",
  "id",
]);

/** Only adapt the document model. Geometry, paint and serialization belong to DesignNext. */
export function exportItems(
  document: SketchDocument,
  selectedIds: readonly string[] = [],
) {
  const selected = new Set(expandGroupSelection(document.items, selectedIds));
  return document.items.filter(
    (item) =>
      item.type !== "group" &&
      // Blank text paints nothing (DesignNext exports it as "empty").
      !(item.type === "text" && !item.text.trim()) &&
      isItemEffectivelyVisible(document.items, item.id) &&
      (!selectedIds.length || selected.has(item.id)),
  );
}

export function toDesignNextBoxes(
  document: SketchDocument,
  selectedIds: readonly string[] = [],
) {
  const items = exportItems(document, selectedIds);
  const boxes: DesignNextBox[] = items.map((item) => {
    const { markup, stroke } = localMarkup(item);
    const { a, b, c, d, e, f } = item.transform;
    // E-44 groups are organizational; child transforms already contain world placement.
    // Keep the item's affine matrix on the SVG element. The original exporter
    // outlines in element user space and then bakes this matrix exactly once.
    // C-4-F-2: DesignNext reads a box's scale as box.width / viewBox.width
    // (exportUserStrokeToPx / svgUserStrokeToCanvasPx) and converts the canvas-px
    // stroke width into user units with it. Expose the item's local x-axis scale
    // the same way and divide it out of the inner matrix (net matrix unchanged),
    // so stroke widths stay in document px instead of scaling with the object.
    const scaleX = Math.hypot(a, b);
    const k = Number.isFinite(scaleX) && scaleX > 1e-9 ? scaleX : 1;
    const svgMarkupOriginal = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1" overflow="visible"><g transform="matrix(${a / k} ${b / k} ${c / k} ${d / k} ${e / k} ${f / k})">${markup}</g></svg>`;
    return {
      id: item.id,
      kind: "svg",
      nativeGeometrySource: buildNativeGeometrySource(item),
      convertedFromText:
        item.type === "svg" &&
        (item.convertedFromText === true ||
          /<g\b[^>]*\bdata-sketch-text-object=["']true["']/.test(item.markup)),
      x: 0,
      y: 0,
      width: k,
      height: k,
      rotation: 0,
      viewBox: { x: 0, y: 0, width: 1, height: 1 },
      preserveAspectRatio: "none",
      svgMarkupOriginal,
      // DesignNext's editor-owned outline policy is outside (upstream c3).
      strokeOverride: "stroke" in item,
      stroke: stroke?.color ?? "none",
      strokeWidth: stroke?.width ?? 0,
      strokePosition: item.type === "svg" && !("stroke" in item)
        ? item.importedStrokePosition ?? "center"
        : stroke?.position ?? "outside",
      strokeLineJoin: stroke?.join ?? "miter",
      strokeLineCap: "butt",
      strokeMiterLimit: stroke?.miterLimit ?? 4,
    };
  });
  return {
    boxes,
    items,
    selectedIds: selectedIds.length ? boxes.map((box) => box.id) : [],
  };
}
