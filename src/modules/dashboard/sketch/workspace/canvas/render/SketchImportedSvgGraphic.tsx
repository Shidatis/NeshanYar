import { useEffect, useId, useState } from "react";
import type { ImportedSvgItem } from "../../../domain/documents";
import { loadDesignNextExport } from "../../../commands/export/designNextRuntime";

type Props = {
  item: ImportedSvgItem;
  zoom: number;
};

export default function SketchImportedSvgGraphic({ item, zoom }: Props) {
  const id = useId();

  const [preview, setPreview] = useState<{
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

      if (!cancelled) {
        setPreview({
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
  }, [item.markup, a, b, c, d, zoom, id]);

  const markup =
    preview?.source === item.markup && preview.zoom === zoom
      ? preview.markup
      : item.markup;

  return (
    <g transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
      <image
        x={item.viewBox.x}
        y={item.viewBox.y}
        width={item.viewBox.width}
        height={item.viewBox.height}
        href={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`}
      />
    </g>
  );
}
