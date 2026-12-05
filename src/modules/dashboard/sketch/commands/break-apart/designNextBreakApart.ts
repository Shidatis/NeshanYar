import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import {
  isEditableVectorItem,
  type ImportedSvgItem,
  type EditableVectorItem,
  type VectorPath,
} from "../../domain/documents";

import { loadDesignNextExport } from "../export/designNextRuntime";

const NS = "http://www.w3.org/2000/svg";

type BreakPart = {
  sourceElement: SVGElement;
  d: string | null;
  fillRule: "nonzero" | "evenodd";
};

export async function breakApartWithDesignNext(
  item: ImportedSvgItem,
): Promise<ImportedSvgItem[]> {
  const runtime = await loadDesignNextExport();

  const state = {
    CSS_PPI: 96,
    nextId: 1,
  };

  const color = runtime.DesignColor.create({ state });
  const boxes = runtime.DesignBoxes.create({ state });
  const scope = runtime.DesignSvgScope.create({ state });

  const view = runtime.DesignView.create({ state });

  const paint = runtime.DesignPaint.create({
    state,
    normalizeFillHex: color.normalizeFillHex,
    rgbToHex: color.rgbToHex,
    isSvgItem: boxes.isSvgItem,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
    roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
  });

  const text = runtime.DesignText.create({
    state,
    boxRotation: () => 0,
    isSvgItem: boxes.isSvgItem,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
    isPaintNone: paint.isPaintNone,
    cssColorToHex: paint.cssColorToHex,
    normalizeFillHex: color.normalizeFillHex,
    normalizeBoxStrokeModel: paint.normalizeBoxStrokeModel,
    collectSvgResourceMarkup: scope.collectSvgResourceMarkup,
  });

  const editable = isEditableVectorItem(item);
  const stroke = editable ? item.stroke : null;
  const sourceAppearance = editable ? item : item.importedAppearance;

  const sourceStroke = sourceAppearance?.stroke ?? null;

  const scaleX = Math.hypot(item.transform.a, item.transform.b);
  const vb = item.viewBox;

  let svg: SVGSVGElement;

  if (editable) {
    svg = document.createElementNS(NS, "svg");

    for (const path of item.vectorPaths) {
      const el = document.createElementNS(NS, "path");

      el.setAttribute("d", path.d);
      el.setAttribute("fill", path.fill ?? "none");
      el.setAttribute("fill-rule", path.fillRule ?? "nonzero");

      if (path.role) {
        el.setAttribute("data-role", path.role);
      }

      svg.appendChild(el);
    }
  } else {
    const parsed = new DOMParser().parseFromString(
      item.markup,
      "image/svg+xml",
    );

    if (parsed.documentElement.localName !== "svg") {
      throw new Error("ساختار SVG نامعتبر است.");
    }

    svg = document.importNode(
      parsed.documentElement,
      true,
    ) as unknown as SVGSVGElement;
  }

  svg.setAttribute("viewBox", `${vb.x} ${vb.y} ${vb.width} ${vb.height}`);

  svg.setAttribute("width", String(vb.width));
  svg.setAttribute("height", String(vb.height));
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("overflow", "visible");

  const host = document.createElement("div");

  host.style.cssText =
    "position:fixed;left:-100000px;top:0;" + "opacity:0;pointer-events:none;";

  const shadow = host.attachShadow({ mode: "open" });

  shadow.appendChild(svg);
  document.body.appendChild(host);

  try {
    const parent = {
      id: item.id,
      kind: "svg",
      convertedFromText: !!item.convertedFromText,
      name: item.name,

      x: vb.x,
      y: vb.y,
      width: vb.width,
      height: vb.height,

      viewBox: vb,
      preserveAspectRatio: "none",

      rotation: 0,
      flipX: false,
      flipY: false,

      fill: sourceAppearance?.fill ?? "none",

      stroke: sourceStroke?.color ?? "none",

      strokeWidth: sourceStroke?.width ?? 0,

      strokeOverride: editable,

      strokePosition: sourceStroke?.position ?? "outside",

      strokeLineJoin: sourceStroke?.join ?? "miter",

      strokeLineCap: "butt",

      strokeMiterLimit: sourceStroke?.miterLimit ?? 4,
    };

    const shapes: BreakPart[] = item.convertedFromText
      ? (text.explodeShapeElements(svg) as SVGElement[]).map((el) =>
          text.resolveBreakApartShape(el),
        )
      : text.explodeImportedSvgElements(svg);

    if (shapes.length < 2) return [];

    const result: ImportedSvgItem[] = [];

    for (let i = 0; i < shapes.length; i++) {
      const shape = shapes[i];

      const part = text.createPartBoxFromShape(
        parent,
        svg,
        shape,
        i,
        shapes.length,
      );

      if (!part) continue;

      const base: ImportedSvgItem = {
        id: createSketchId(),
        type: "svg",
        convertedFromText: !!part.convertedFromText,
        name: part.name,

        visible: item.visible,
        parentId: item.parentId,

        rotationDegrees: item.rotationDegrees,
        transform: { ...item.transform },

        markup: part.svgMarkup,
        viewBox: { ...part.viewBox },
      };
      if (!editable) {
        const parsed = new DOMParser().parseFromString(
          part.svgMarkup,
          "image/svg+xml",
        );

        const detected = paint.detectSvgPaint(parsed.documentElement);

        const width =
          Math.max(0, Number(part.strokeWidth) || 0) *
          (part.strokeOverride ? 1 : scaleX);
        base.importedAppearance = {
          fill: paint.isPaintNone(detected.fill)
            ? null
            : paint.cssColorToHex(detected.fill),

          stroke:
            width > 0 && !paint.isPaintNone(part.stroke)
              ? {
                  color: paint.cssColorToHex(part.stroke),
                  width,
                  join: part.strokeLineJoin ?? "miter",
                  miterLimit: part.strokeMiterLimit ?? 4,
                  position:
                    part.strokePosition === "inside" ? "inside" : "outside",
                  mode: sourceStroke?.mode ?? "normal",
                }
              : null,

          paintMode: detected.paintMode === "mixed" ? "mixed" : "single",
        };
      }
      if (editable && shape.d) {
        const el = shape.sourceElement;
        const fill = el.getAttribute("fill");
        const role = el.getAttribute("data-role");

        const path: VectorPath = {
          d: shape.d,

          fill: paint.isPaintNone(fill) ? null : fill,

          fillRule:
            shape.fillRule === "evenodd" ||
            (!shape.fillRule && el.getAttribute("fill-rule") === "evenodd")
              ? "evenodd"
              : "nonzero",

          role: role === "body" || role === "dot" ? role : undefined,
        };

        const vector: EditableVectorItem = {
          ...base,

          fill: path.fill,
          stroke: stroke ? { ...stroke } : null,

          vectorPaths: [path],

          clipFrame: item.clipFrame ? { ...item.clipFrame } : null,

          geometryPaths: item.clipFrame ? undefined : [path.d],
        };

        result.push(vector);
      } else {
        result.push(base);
      }
    }

    return result.length >= 2 ? result : [];
  } finally {
    host.remove();
  }
}
