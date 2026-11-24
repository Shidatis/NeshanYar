import {
  fromDocumentUnit,
  type Matrix2D,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

export const COREL_UNITS_PER_MM = 100;

export const PX_TO_COREL = fromDocumentUnit(1, "mm") * COREL_UNITS_PER_MM;

export function pxToCorelUnits(value: number): number {
  return value * PX_TO_COREL;
}

export function toCorelMatrix(matrix: Matrix2D): Matrix2D {
  return {
    a: pxToCorelUnits(matrix.a),
    b: pxToCorelUnits(matrix.b),
    c: pxToCorelUnits(matrix.c),
    d: pxToCorelUnits(matrix.d),
    e: pxToCorelUnits(matrix.e),
    f: pxToCorelUnits(matrix.f),
  };
}

export function createExportRoot(document: SketchDocument) {
  const { width, height } = document.page;

  const unit = document.displayUnit;

  const unitLabel = unit === "inch" ? "in" : unit;

  const format = (value: number) => String(Number(value.toFixed(8)));

  return {
    width: format(fromDocumentUnit(width, unit)) + unitLabel,

    height: format(fromDocumentUnit(height, unit)) + unitLabel,

    unit: unitLabel,

    viewBox: [
      0,
      0,
      Math.max(1, Math.round(pxToCorelUnits(width))),
      Math.max(1, Math.round(pxToCorelUnits(height))),
    ].join(" "),

    version: "1.1",

    xmlSpace: "preserve",

    style:
      "shape-rendering:geometricPrecision; " +
      "text-rendering:geometricPrecision; " +
      "image-rendering:optimizeQuality; " +
      "fill-rule:evenodd; clip-rule:evenodd",

    fillRule: "evenodd",

    creator: "Tabloyar",

    layerId: "Layer_x0020_1",

    layerMetadataId: "CorelCorpID_0Corel-Layer",
  };
}
