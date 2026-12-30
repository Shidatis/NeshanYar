import { inlineSvgText } from "./inlineSvgText";
import { useId, useMemo } from "react";
import type { ImportedSvgItem } from "../../../domain/documents";
import { paintElements } from "../../../commands/import-svg/svgPaintParts";
import { screenStrokeOverride } from "./canvasStroke";

// Work on the preview DOM only. Keep the source markup intact for export and undo.
function alignPreview(
  svg: Element, scope: string, scale: number, zoom: number,
  position: ImportedSvgItem["importedStrokePosition"],
  appearance: ImportedSvgItem["importedAppearance"],
) {
  if (!appearance?.stroke && !appearance?.parts?.length) return 0;
  const nodes = paintElements(svg);
  const ns = "http://www.w3.org/2000/svg";
  const defs = svg.ownerDocument.createElementNS(ns, "defs");
  svg.appendChild(defs);
  let padding = 0;
  const parts = appearance.parts ?? nodes.map((_, index) =>
    ({ index, scale, stroke: appearance.stroke }));
  for (const { index, stroke, scale: localScale } of parts) {
    const node = nodes[index];
    if (!node || !stroke || !(localScale > 0)) continue;
    const pixel = screenStrokeOverride(stroke, zoom);
    const width = pixel ? pixel / zoom : stroke.width;
    if (pixel) {
      padding = Math.max(padding, width / scale);
      node.style.setProperty("stroke-width", String(width / localScale), "important");
    }
    if (!position || node.localName === "line" || node.localName === "polyline" ||
        (node.localName === "path" && !/[zZ]/.test(node.getAttribute("d") ?? ""))) continue;
    const inside = position === "inside";
    const id = scope + "-edge-" + index;
    const boundary = svg.ownerDocument.createElementNS(ns, inside ? "clipPath" : "mask");
    boundary.id = id;
    const silhouette = node.cloneNode(true) as SVGGraphicsElement;
    silhouette.removeAttribute("id");
    silhouette.removeAttribute("transform");
    silhouette.style.setProperty("fill", "black", "important");
    silhouette.style.setProperty("stroke", "none", "important");
    silhouette.style.setProperty("fill-opacity", "1", "important");
    silhouette.style.setProperty("opacity", "1", "important");
    silhouette.setAttribute("clip-rule", node.getAttribute("fill-rule") ?? "nonzero");
    if (!inside) {
      padding = Math.max(padding, width * Math.max(2, stroke.miterLimit) / scale);
      const white = svg.ownerDocument.createElementNS(ns, "rect");
      for (const target of [boundary, white]) {
        target.setAttribute("x", "-500%");
        target.setAttribute("y", "-500%");
        target.setAttribute("width", "1100%");
        target.setAttribute("height", "1100%");
      }
      white.style.setProperty("fill", "white", "important");
      white.style.setProperty("stroke", "none", "important");
      boundary.appendChild(white);
    }
    boundary.appendChild(silhouette);
    defs.appendChild(boundary);
    const edge = node.cloneNode(true) as SVGGraphicsElement;
    edge.removeAttribute("id");
    edge.style.setProperty("fill", "none", "important");
    edge.style.setProperty("stroke-width", String(2 * width / localScale), "important");
    edge.setAttribute(inside ? "clip-path" : "mask", "url(#" + id + ")");
    node.style.setProperty("stroke", "none", "important");
    node.after(edge);
  }
  return padding;
}

type Props = {
  item: ImportedSvgItem;
  zoom: number;
};

export default function SketchImportedSvgGraphic({ item, zoom }: Props) {
  const id = useId();

  const { a, b, c, d, e, f } = item.transform;
  const { importedAppearance, importedStrokePosition, viewBox, markup: source } = item;
  const pixelStroke = screenStrokeOverride(importedAppearance?.stroke, zoom) ||
    importedAppearance?.parts?.some(part => screenStrokeOverride(part.stroke, zoom));
  const previewZoom = pixelStroke && zoom > 0 ? zoom : 1;
  const scale = Math.hypot(a, b) || 1;
  const { markup, padding } = useMemo(() => {
    const original = { markup: source, padding: 0 };
    if ((!importedStrokePosition && !pixelStroke) || typeof DOMParser === "undefined") return original;
    const svg = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
    if (svg.localName !== "svg") return original;
    const scope = "dn-" + id.replace(/[^a-zA-Z0-9_-]/g, "");
    const padding = alignPreview(svg, scope, scale, previewZoom, importedStrokePosition, importedAppearance);
    if (padding) {
      const { x, y, width, height } = viewBox;
      svg.setAttribute("viewBox", [x - padding, y - padding, width + padding * 2, height + padding * 2].join(" "));
    }
    return { padding, markup: new XMLSerializer().serializeToString(svg) };
  }, [source, importedStrokePosition, importedAppearance, viewBox, scale, previewZoom, pixelStroke, id]);

  const lettering = useMemo(() => inlineSvgText(markup), [markup]);
  return (
    <g transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
      {lettering ?? <image
        x={item.viewBox.x - padding}
        y={item.viewBox.y - padding}
        width={item.viewBox.width + 2 * padding}
        height={item.viewBox.height + 2 * padding}
        href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`}
      />}
    </g>
  );
}
