import type { ImportedSvgItem } from "../../domain/documents";
import type { Appearance } from "../../domain/documents/appearance";
import type { AppearanceTarget } from "../../workspace/canvasRight/appearanceModel";
import { loadDesignNextExport } from "../export/designNextRuntime";
import { paintElements, summarizePaint } from "./svgPaintParts";

export async function paintImportedSvgAppearance(
  item: ImportedSvgItem,
  appearance: Appearance,
  target: AppearanceTarget["target"],
): Promise<ImportedSvgItem> {
  if (target === "stroke-color" && (!appearance.stroke || !item.importedAppearance?.stroke)) {
    item = { ...item, importedStrokePosition: appearance.stroke?.position };
  }
  const parts = item.importedAppearance?.parts;
  if (parts?.length) {
    const root = new DOMParser().parseFromString(item.markup, "image/svg+xml").documentElement;
    const nodes = paintElements(root);
    const hasFill = parts.some(p => p.fill !== null);
    const hasStroke = parts.some(p => p.stroke !== null);
    const updated = parts.map(part => {
      const el = nodes[part.index];
      if (!el) throw new Error("مسیر مورد نظر در فایل SVG پیدا نشد.");
      const write = (property: string, value: string) => {
        el.setAttribute(property, value);
        el.style.setProperty(property, value, "important");
      };
      if (target === "fill") {
        if (hasFill && !part.fill) return part;
        write("fill", appearance.fill ?? "none");
        return { ...part, fill: appearance.fill, fillRef: undefined };
      }
      const stroke = appearance.stroke;
      if (target === "stroke-color") {
        if (hasStroke && !part.stroke) return part;
        write("stroke", stroke?.color ?? "none");
        if (stroke && !part.stroke) {
          write("stroke-width", String(stroke.width / part.scale));
          write("stroke-linejoin", stroke.join);
        }
        return { ...part, strokeRef: undefined,
          stroke: stroke && { ...(part.stroke ?? stroke), color: stroke.color } };
      }
      if (!stroke || !part.stroke) return part;
      if (target === "stroke-width") {
        write("stroke-width", String(stroke.width / part.scale));
        return { ...part, stroke: { ...part.stroke, width: stroke.width } };
      }
      if (target === "stroke-join") {
        write("stroke-linejoin", stroke.join);
        return { ...part, stroke: { ...part.stroke, join: stroke.join } };
      }
      return part;
    });
    return { ...item, markup: new XMLSerializer().serializeToString(root),
      importedAppearance: summarizePaint(updated) };
  }
  // Older documents predate per-path paint information.
  const runtime = await loadDesignNextExport();

  const state = { CSS_PPI: 96 };

  const color = runtime.DesignColor.create({ state });
  const view = runtime.DesignView.create({ state });

  const paint = runtime.DesignPaint.create({
    state,
    normalizeFillHex: color.normalizeFillHex,
    rgbToHex: color.rgbToHex,
    canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
  });

  const svg = new DOMParser().parseFromString(
    item.markup,
    "image/svg+xml",
  ).documentElement;

  const stroke = appearance.stroke;
  const isFillChange = target === "fill";
  paint.paintSvgDocument(svg, {
    fill: appearance.fill ?? "none",
    fillOverride: isFillChange,
    replacePaintServers: isFillChange,

    strokeOverride: !isFillChange,
    stroke: stroke?.color ?? "none",
    strokeWidth: stroke?.width ?? 0,
    strokeLineJoin: stroke?.join ?? "miter",
    strokeLineCap: "butt",
    strokeMiterLimit: stroke?.miterLimit ?? 4,

    width: item.viewBox.width * Math.hypot(item.transform.a, item.transform.b),

    viewBox: item.viewBox,
  });

  const { markup } = paint.serializeSvgBoxMarkup(svg);

  return {
    ...item,
    markup,
    importedAppearance: {
      fill: appearance.fill,
      stroke: appearance.stroke,
      paintMode: isFillChange
        ? "single"
        : (item.importedAppearance?.paintMode ?? "single"),
    },
  };
}
