import type { SketchItem } from "../../domain/documents";

import { getPolygonVertices, getStarVertices } from "../../domain/shapes";

import type { DesignNextBox } from "./designNextRuntime";

type NativeSource = NonNullable<DesignNextBox["nativeGeometrySource"]>;

export function buildNativeGeometrySource(
  item: SketchItem,
): NativeSource | undefined {
  const { a, b, c, d, e, f } = item.transform;

  if (![a, b, c, d, e, f].every(Number.isFinite)) {
    return undefined;
  }

  const determinant = a * d - b * c;

  if (Math.abs(determinant) < 1e-12) {
    return undefined;
  }

  const point = (x: number, y: number) => ({
    x: a * x + c * y + e,
    y: b * x + d * y + f,
  });

  const EPS = 1e-9;

  let markup: string;

  switch (item.type) {
    case "rectangle": {
      // Rotated or skewed rectangles keep the existing path.
      if (Math.abs(b) > EPS || Math.abs(c) > EPS) {
        return undefined;
      }

      const p1 = point(0, 0);
      const p2 = point(item.size.width, item.size.height);

      const x = Math.min(p1.x, p2.x);
      const y = Math.min(p1.y, p2.y);

      const width = Math.abs(p2.x - p1.x);
      const height = Math.abs(p2.y - p1.y);

      if (!(width > 0 && height > 0)) {
        return undefined;
      }

      markup = `<rect x="${x}" y="${y}" width="${width}" height="${height}"/>`;

      break;
    }

    case "ellipse": {
      const localRx = item.size.width / 2;
      const localRy = item.size.height / 2;

      const center = point(localRx, localRy);

      const rx = Math.hypot(a * localRx, c * localRy);

      const ry = Math.hypot(b * localRx, d * localRy);

      const cross = a * b * localRx ** 2 + c * d * localRy ** 2;

      if (!(rx > 0 && ry > 0) || Math.abs(cross) > EPS * rx * ry) {
        return undefined;
      }

      if (Math.abs(rx - ry) <= EPS * Math.max(rx, ry)) {
        markup = `<circle cx="${center.x}" ` + `cy="${center.y}" r="${rx}"/>`;
      } else {
        markup =
          `<ellipse cx="${center.x}" ` +
          `cy="${center.y}" rx="${rx}" ry="${ry}"/>`;
      }

      break;
    }

    case "polygon":
    case "star": {
      const vertices =
        item.type === "polygon"
          ? getPolygonVertices(item)
          : getStarVertices(item);

      const transformed = vertices.map((p) => point(p.x, p.y));

      if (
        transformed.length < 3 ||
        transformed.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
      ) {
        return undefined;
      }

      const points = transformed.map((p) => `${p.x},${p.y}`).join(" ");

      markup = `<polygon points="${points}"/>`;

      break;
    }

    default:
      return undefined;
  }

  return {
    kind: "svg",
    x: 0,
    y: 0,
    width: 1,
    height: 1,
    rotation: 0,

    viewBox: {
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    },

    preserveAspectRatio: "none",

    svgMarkupOriginal:
      `<svg xmlns="http://www.w3.org/2000/svg" ` +
      `viewBox="0 0 1 1" overflow="visible">` +
      markup +
      `</svg>`,
  };
}
