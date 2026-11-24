import svgpath from "svgpath";
import { svgPathBbox } from "svg-path-bbox";

import {
  IDENTITY_MATRIX,
  type ImportedSvgItem,
  type Matrix2D,
  type Rect,
} from "../documents";

import { unionBounds, transformedLocalRectBounds } from "./bounds";

export function resolveSvgBounds(
  item: ImportedSvgItem,
  matrix: Matrix2D = item.transform,
): Rect {
  if (!item.geometryPaths?.length) {
    return transformedLocalRectBounds(item.viewBox, matrix);
  }

  const { a, b, c, d, e, f } = matrix;

  const bounds = item.geometryPaths.map((path) => {
    const transformed = svgpath(path).matrix([a, b, c, d, e, f]).toString();

    const [minX, minY, maxX, maxY] = svgPathBbox(transformed);

    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  });

  const result = unionBounds(bounds);

  if (!result) {
    throw new Error("Invalid SVG geometry bounds");
  }

  return result;
}

export function resolveSvgLocalBounds(item: ImportedSvgItem): Rect {
  return resolveSvgBounds(item, IDENTITY_MATRIX);
}
