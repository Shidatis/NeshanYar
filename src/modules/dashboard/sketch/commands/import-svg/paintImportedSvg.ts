import type { ImportedSvgItem } from "../../domain/documents";
import type { Appearance } from "../../domain/documents/appearance";
import type { AppearanceTarget } from "../../workspace/canvasRight/appearanceModel";
import { loadDesignNextExport } from "../export/designNextRuntime";

export async function paintImportedSvgAppearance(
  item: ImportedSvgItem,
  appearance: Appearance,
  target: AppearanceTarget["target"],
): Promise<ImportedSvgItem> {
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
