import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import {
  type SketchDocument,
  type SketchItem,
  type EditableVectorItem,
} from "../../domain/documents";
import type { StrokeJoin } from "../../domain/documents/appearance";
import { toDesignNextBoxes } from "../export/designNextAdapter";

import {
  loadDesignNextExport,
  type DesignNextBox,
} from "../export/designNextRuntime";

type OutlineBox = DesignNextBox & {
  name?: string;
  fill: string;
  svgMarkup: string;
  liveSvg?: SVGSVGElement;
  displayHairline?: boolean;
  fillOverride?: boolean;
};

export type OutlineResult = {
  update: SketchItem[];
  add: {
    item: EditableVectorItem;
    index: number;
  }[];
  selectedIds: string[];
};

export function getOutlineTargets(
  document: SketchDocument,
  selectedIds: readonly string[],
): SketchItem[] {
  const selected = new Set(selectedIds);

  return document.items.filter((item) => {
    if (
      !selected.has(item.id) ||
      !item.visible ||
      item.parentId ||
      item.type === "text" ||
      item.type === "group"
    ) {
      return false;
    }

    const stroke =
      "stroke" in item
        ? item.stroke
        : item.type === "svg"
          ? item.importedAppearance?.stroke
          : null;

    return !!(stroke && stroke.width > 0 && stroke.color !== "none");
  });
}

export async function convertOutlineWithDesignNext(
  document: SketchDocument,
  selectedIds: readonly string[],
): Promise<OutlineResult | null> {
  const targets = getOutlineTargets(document, selectedIds);

  if (!targets.length) return null;

  const runtime = await loadDesignNextExport();

  const state = { CSS_PPI: 96 };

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

  const text = runtime.DesignText.create({
    state,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
  });

  const geometry = runtime.DesignGeometry;

  const adapted = toDesignNextBoxes(
    document,
    targets.map((item) => item.id),
  );

  const host = window.document.createElement("div");

  Object.assign(host.style, {
    position: "fixed",
    left: "-100000px",
    top: "0",
    opacity: "0",
    pointerEvents: "none",
  });

  window.document.body.appendChild(host);

  const noop = () => undefined;

  function mountBox(box: OutlineBox) {
    box.liveSvg?.remove();

    const parsed = new DOMParser().parseFromString(
      box.svgMarkup,
      "image/svg+xml",
    );

    const svg = window.document.importNode(
      parsed.documentElement,
      true,
    ) as unknown as SVGSVGElement;

    svg.setAttribute("width", String(box.width));
    svg.setAttribute("height", String(box.height));

    host.appendChild(svg);
    box.liveSvg = svg;
  }

  function refreshBox(box: OutlineBox) {
    mountBox(box);

    if (box.strokeOverride && box.strokeWidth === 0 && box.liveSvg) {
      paint.paintSvgDocument(box.liveSvg, {
        ...box,
        fillOverride: false,
        strokeOverride: true,
        stroke: "none",
        strokeWidth: 0,
      });
    }
  }

  try {
    const boxes: OutlineBox[] = [];

    for (const item of targets) {
      const source = adapted.boxes.find((box) => box.id === item.id);

      if (!source) continue;

      const appearance =
        "stroke" in item
          ? item
          : item.type === "svg"
            ? item.importedAppearance
            : undefined;

      const box: OutlineBox = {
        ...source,
        name: item.name,
        svgMarkup: source.svgMarkupOriginal,
        fill: appearance?.fill ?? "none",
        fillOverride: false,
      };

      mountBox(box);

      if (!source.strokeOverride) {
        const detected = paint.detectSvgPaint(box.liveSvg);

        box.fill = detected.fill ?? "none";

        box.stroke = appearance?.stroke?.color ?? "none";

        box.strokeWidth = appearance?.stroke?.width ?? 0;
      }

      boxes.push(box);
    }

    const originals = boxes.slice();

    let resultSelection: string[] = [];
    let historyRequested = false;

    const engine = runtime.DesignWeld.create({
      boxes,
      geometry,

      allocateId: () => createSketchId(),

      getSelectedBoxes: () => originals.slice(),

      getSelectionStyleOwner: () => originals[originals.length - 1],

      isSvgItem: (box: OutlineBox) => box.kind === "svg",

      refreshSvgPaint: refreshBox,

      listSvgShapeElements: text.listSvgShapeElements,

      effectiveFillRule: text.effectiveFillRule,

      boundsFromPathData: geometry.getPathBounds,

      boxRotation: (box: OutlineBox) => box.rotation,

      extractCssColor: paint.extractCssColor,

      outsideStrokeWidth: paint.outsideStrokeWidth,

      isPaintNone: paint.isPaintNone,

      normalizeFillHex: color.normalizeFillHex,

      pushHistory: () => {
        historyRequested = true;
      },

      applySvgStyles: noop,
      renderList: noop,
      setStatus: noop,

      createSvgElement: mountBox,

      ensureCanvasFits: noop,

      selectBox: (id: string) => {
        resultSelection = [id];
      },

      setSelection: (ids: string[]) => {
        resultSelection = ids;
      },

      toFaDigits: (value: number) => String(value),

      weldButton: null,
      convertOutlineButton: null,

      canvasGrowPad: 400,

      defaultStrokeWidthPx: (0.2 * 96) / 25.4,
    });

    engine.convertOutlineToObject();

    if (!historyRequested) return null;

    const originalIds = new Set(originals.map((box) => box.id));

    const createdBoxes = boxes.filter((box) => !originalIds.has(box.id));

    if (!createdBoxes.length) return null;

    const update: SketchItem[] = [];
    const add: OutlineResult["add"] = [];

    for (const created of createdBoxes) {
      const sourceBox = boxes[boxes.indexOf(created) + 1];

      if (!sourceBox || !originalIds.has(sourceBox.id)) {
        throw new Error("شکل اصلی حاشیه پیدا نشد.");
      }

      const sourceItem = targets.find((item) => item.id === sourceBox.id);

      if (!sourceItem) {
        throw new Error("Invalid outline source");
      }

      const parsed = new DOMParser().parseFromString(
        created.svgMarkup,
        "image/svg+xml",
      );

      const d = parsed.querySelector("path")?.getAttribute("d");

      if (!d) {
        throw new Error("هندسه خروجی حاشیه نامعتبر است.");
      }

      const vb = created.viewBox;

      const sx = created.width / vb.width;
      const sy = created.height / vb.height;

      const fill = created.fill;

      const item: EditableVectorItem = {
        id: created.id,
        type: "svg",
        name: created.name ?? "حاشیه",
        visible: true,
        parentId: null,

        convertedFromText: !!created.convertedFromText,

        rotationDegrees: 0,

        transform: {
          a: sx,
          b: 0,
          c: 0,
          d: sy,
          e: created.x - vb.x * sx,
          f: created.y - vb.y * sy,
        },

        viewBox: { ...vb },

        markup: created.svgMarkup,

        geometryPaths: [d],

        vectorPaths: [
          {
            d,
            fill,
            fillRule: "nonzero",
          },
        ],

        fill,
        stroke: null,

        displayHairline: {
          join: (created.strokeLineJoin === "round" ||
          created.strokeLineJoin === "bevel"
            ? created.strokeLineJoin
            : "miter") satisfies StrokeJoin,
          miterLimit: created.strokeMiterLimit ?? 4,
        },
      };

      if ("stroke" in sourceItem) {
        update.push({
          ...sourceItem,
          stroke: null,
          displayHairline: item.displayHairline,
        });
      } else if (sourceItem.type === "svg") {
        const xml = new DOMParser().parseFromString(
          sourceItem.markup,
          "image/svg+xml",
        );

        paint.paintSvgDocument(xml.documentElement, {
          ...sourceBox,
          fillOverride: false,
          strokeOverride: true,
          stroke: "none",
          strokeWidth: 0,
        });

        update.push({
          ...sourceItem,

          markup: new XMLSerializer().serializeToString(xml.documentElement),

          importedAppearance: {
            fill: sourceItem.importedAppearance?.fill ?? null,

            stroke: null,

            paintMode: sourceItem.importedAppearance?.paintMode ?? "single",
          },

          displayHairline: item.displayHairline,
        });
      }

      add.push({
        item,
        index: document.items.findIndex(
          (candidate) => candidate.id === sourceItem.id,
        ),
      });
    }

    // Inserting from the highest index avoids
    // shifting the earlier source positions.
    add.sort((a, b) => b.index - a.index);

    return {
      update,
      add,
      selectedIds: resultSelection,
    };
  } finally {
    host.remove();
  }
}
