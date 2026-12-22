import { useEffect, useId, useState } from "react";
import type { ImportedSvgItem } from "../../../domain/documents";
import { loadDesignNextExport } from "../../../commands/export/designNextRuntime";
import { paintElements } from "../../../commands/import-svg/svgPaintParts";

// Work on the preview DOM only. Keep the source markup intact for export and undo.
function alignPreview(
  svg: Element, scope: string, scale: number,
  position: ImportedSvgItem["importedStrokePosition"],
  appearance: ImportedSvgItem["importedAppearance"],
) {
  if (!position || !appearance?.stroke) return 0;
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
    if (node.localName === "line" || node.localName === "polyline" ||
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
      padding = Math.max(padding, stroke.width * Math.max(2, stroke.miterLimit) / scale);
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
    edge.style.setProperty("stroke-width", String(2 * stroke.width / localScale), "important");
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

  const [preview, setPreview] = useState<{
    padding: number;
    source: string;
    zoom: number;
    markup: string;
  } | null>(null);

  const { a, b, c, d, e, f } = item.transform;

  useEffect(() => {
    let cancelled = false;

    async function buildPreview() {
      const runtime = await loadDesignNextExport();

      const state = { CSS_PPI: 96, zoom };

      const color = runtime.DesignColor.create({ state });

      const view = runtime.DesignView.create({ state });

      const paint = runtime.DesignPaint.create({
        state,
        normalizeFillHex: color.normalizeFillHex,
        rgbToHex: color.rgbToHex,
        svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
        canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
        roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
      });

      const scaleX = Math.hypot(a, b);
      const scaleY = Math.hypot(c, d);

      const userToScreen = Math.min(scaleX, scaleY) * zoom;

      const widths = paint.collectSourceStrokeWidths(item.markup);

      const xml = new DOMParser().parseFromString(item.markup, "image/svg+xml");

      const svg = xml.documentElement;

      if (svg.localName !== "svg") return;

      const scope = `dn-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;

      svg.setAttribute("data-dn-preview", scope);

      const selector = `[data-dn-preview="${scope}"]`;

      const css = paint
        .buildHairlineBoostCss(selector, widths, userToScreen, 1.5)
        .split(`${selector} svg `)
        .join(`${selector} `);

      if (css) {
        const style = xml.createElementNS(
          "http://www.w3.org/2000/svg",
          "style",
        );

        style.textContent = css;
        svg.appendChild(style);
      }

      const padding = alignPreview(svg, scope, scaleX || 1, item.importedStrokePosition, item.importedAppearance);
      if (padding) {
        const { x, y, width, height } = item.viewBox;
        svg.setAttribute("viewBox", [x - padding, y - padding, width + padding * 2, height + padding * 2].join(" "));
      }
      if (!cancelled) {
        setPreview({
          padding,
          source: item.markup,
          zoom,
          markup: new XMLSerializer().serializeToString(svg),
        });
      }
    }

    void buildPreview().catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [item.markup, item.importedStrokePosition, item.importedAppearance, item.viewBox, a, b, c, d, zoom, id]);

  const current = preview?.source === item.markup && preview.zoom === zoom ? preview : null;
  const padding = current?.padding ?? 0;
  const markup = current?.markup ?? item.markup;

  return (
    <g transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
      <image
        x={item.viewBox.x - padding}
        y={item.viewBox.y - padding}
        width={item.viewBox.width + 2 * padding}
        height={item.viewBox.height + 2 * padding}
        href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`}
      />
    </g>
  );
}
