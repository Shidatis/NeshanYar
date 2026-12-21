import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import {
  type SketchDocument,
  type SketchItem,
  type ImportedSvgItem,
  type EditableVectorItem,
  type Stroke,
} from "../../domain/documents";

import { toDesignNextBoxes } from "../export/designNextAdapter";
import {
  DesignNextBox,
  loadDesignNextExport,
} from "../export/designNextRuntime";

type WeldBox = {
  id: string;
  kind: "svg";
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipX?: boolean;
  flipY?: boolean;
  convertedFromText?: boolean;
  viewBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };

  svgMarkup: string;
  svgMarkupOriginal: string;

  liveSvg?: SVGSVGElement;

  fill: string;
  stroke: string;
  strokeWidth: number;
  strokeOverride: boolean;
  strokePosition: DesignNextBox["strokePosition"];
  preserveAspectRatio?: string;
};

export type WeldResult = {
  sourceIds: string[];
  item: ImportedSvgItem;
  index: number;
};

export async function weldWithDesignNext(
  document: SketchDocument,
  selectedIds: readonly string[],
  selectionStyleOwnerId: string | null = null,
): Promise<WeldResult | null> {
  if (!selectedIds.length) return null;

  const selectedItems = selectedIds
    .map((id) => document.items.find((item) => item.id === id))
    .filter((item): item is SketchItem => !!item);

  if (
    selectedItems.length !== selectedIds.length ||
    selectedItems.some(
      (item) =>
        item.type === "text" ||
        item.type === "group" ||
        !item.visible ||
        !!item.parentId,
    )
  ) {
    return null;
  }

  const runtime = await loadDesignNextExport();

  const state = {
    CSS_PPI: 96,
  };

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

  const adapted = toDesignNextBoxes(document, selectedIds);

  const byId = new Map(adapted.boxes.map((box) => [box.id, box]));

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

  let historyRequested = false;
  let status = "";

  function mountBox(box: WeldBox) {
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

  try {
    const boxes: WeldBox[] = [];

    for (const item of selectedItems) {
      const adaptedBox = byId.get(item.id);

      if (!adaptedBox) {
        return null;
      }

      const box: WeldBox = {
        ...adaptedBox,

        name: item.name,

        convertedFromText:
          item.type === "svg" && item.convertedFromText === true,

        svgMarkup: adaptedBox.svgMarkupOriginal,

        fill: "none",
      };

      mountBox(box);

      if ("fill" in item && "stroke" in item) {
        box.fill = item.fill ?? "none";
      } else {
        const detected = paint.detectSvgPaint(
          new DOMParser().parseFromString(
            item.type === "svg" ? item.markup : box.svgMarkup,
            "image/svg+xml",
          ).documentElement,
        );

        box.fill = detected.fill ?? "none";

        if (item.type === "svg") {
          const scaleX = Math.hypot(item.transform.a, item.transform.b);

          const importedStroke = paint.strokeImportFromDetected(
            detected,
            item.viewBox.width * scaleX,
            item.viewBox.width,
          );

          box.stroke = importedStroke.stroke;
          box.strokeWidth = importedStroke.strokeWidth;
          box.strokeOverride = false;
        }
      }

      boxes.push(box);
    }

    const styleOwner =
      boxes.find((box) => box.id === selectionStyleOwnerId) ??
      boxes[boxes.length - 1];
    const ownerItem = selectedItems.find((item) => item.id === styleOwner.id)!;

    let selectedResultId: string | null = null;

    const weld = runtime.DesignWeld.create({
      boxes,
      geometry,

      allocateId: () => createSketchId(),

      getSelectedBoxes: () => boxes.slice(),

      getSelectionStyleOwner: () => styleOwner,

      isSvgItem: (box: WeldBox) => box.kind === "svg",

      refreshSvgPaint: mountBox,

      listSvgShapeElements: text.listSvgShapeElements,

      effectiveFillRule: text.effectiveFillRule,

      boundsFromPathData: geometry.getPathBounds,

      boxRotation: (box: WeldBox) => box.rotation,

      extractCssColor: paint.extractCssColor,

      outsideStrokeWidth: paint.outsideStrokeWidth,

      isPaintNone: paint.isPaintNone,

      normalizeFillHex: color.normalizeFillHex,

      pushHistory: () => {
        historyRequested = true;
      },

      applySvgStyles: noop,

      renderList: noop,

      setStatus: (message: string) => {
        status = message;
      },

      createSvgElement: noop,

      ensureCanvasFits: noop,

      selectBox: (id: string) => {
        selectedResultId = id;
      },

      setSelection: noop,

      toFaDigits: (value: number) => String(value),

      weldButton: null,

      convertOutlineButton: null,

      canvasGrowPad: 400,

      defaultStrokeWidthPx: 0.288,
    });

    weld.weldSelected();

    if (!historyRequested) {
      if (status) {
        console.info(status);
      }

      return null;
    }

    const resultBox = selectedResultId
      ? boxes.find((box) => box.id === selectedResultId)
      : boxes[0];

    if (!resultBox) {
      throw new Error("نتیجه Weld پیدا نشد.");
    }

    const parsed = new DOMParser().parseFromString(
      resultBox.svgMarkup,
      "image/svg+xml",
    );

    const resultPath = parsed.querySelector("path");

    const d = resultPath?.getAttribute("d");

    if (!d) {
      throw new Error("مسیر خروجی Weld نامعتبر است.");
    }

    const vb = resultBox.viewBox;

    const sx = resultBox.width / vb.width;

    const sy = resultBox.height / vb.height;

    const bounds = geometry.getPathBounds(d);

    if (!bounds) {
      throw new Error("محدوده هندسی Weld نامعتبر است.");
    }

    const fill = paint.isPaintNone(resultBox.fill) ? null : resultBox.fill;

    const sourceStroke =
      "stroke" in ownerItem
        ? ownerItem.stroke
        : ownerItem.type === "svg"
          ? (ownerItem.importedAppearance?.stroke ?? null)
          : null;
    const stroke: Stroke | null =
      resultBox.strokeWidth > 0 && !paint.isPaintNone(resultBox.stroke)
        ? {
            color: resultBox.stroke,

            width: resultBox.strokeWidth,

            mode: sourceStroke?.mode ?? "normal",

            position: sourceStroke?.position ?? "outside",

            join: sourceStroke?.join ?? "miter",

            miterLimit: sourceStroke?.miterLimit ?? 4,
          }
        : null;

    const base: ImportedSvgItem = {
      id: resultBox.id,

      type: "svg",

      convertedFromText: !!resultBox.convertedFromText,

      name: resultBox.name ?? "Weld",

      visible: true,

      parentId: null,

      rotationDegrees: 0,

      transform: {
        a: sx,
        b: 0,
        c: 0,
        d: sy,
        e: resultBox.x - vb.x * sx,
        f: resultBox.y - vb.y * sy,
      },

      markup: resultBox.svgMarkup,

      viewBox: {
        ...vb,
      },

      geometryPaths: [d],
    };

    // Preserve imported SVG's original centred stroke.
    const hasNativeStroke =
      !resultBox.strokeOverride &&
      resultBox.strokeWidth > 0 &&
      !paint.isPaintNone(resultBox.stroke);

    let result: ImportedSvgItem = {
      ...base,

      importedAppearance: {
        fill,
        stroke,
        paintMode: "single",
      },
    };
    if (!hasNativeStroke) {
      const editable: EditableVectorItem = {
        ...base,

        fill,

        stroke,

        vectorPaths: [
          {
            d,
            fill,
            fillRule: "nonzero",
          },
        ],
      };

      result = editable;
    }

    const index = Math.min(
      ...selectedItems.map((item) =>
        document.items.findIndex((candidate) => candidate.id === item.id),
      ),
    );

    return {
      sourceIds: selectedItems.map((item) => item.id),

      item: result,

      index,
    };
  } finally {
    host.remove();
  }
}
