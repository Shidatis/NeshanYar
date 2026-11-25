import type { Point, SketchItem } from "../documents";
import { invertMatrix, transformPoint } from "../transform/matrix";
import { designNextStrokeScale } from "../transform/strokeScale";
import { getPolygonVertices, getStarVertices } from "../shapes";
import { isPointInClosedPolygon } from "./polygon";

type ShapeItem = Extract<
  SketchItem,
  { type: "rectangle" | "ellipse" | "polygon" | "star" }
>;

const EPSILON = 1e-9;

const cross = (a: Point, b: Point): number => a.x * b.y - a.y * b.x;
const subtract = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y });
const add = (a: Point, b: Point): Point => ({ x: a.x + b.x, y: a.y + b.y });
const multiply = (a: Point, factor: number): Point => ({ x: a.x * factor, y: a.y * factor });

function areaTwice(points: readonly Point[]): number {
  return points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + cross(point, next);
  }, 0);
}

function onSegmentStrip(
  point: Point,
  a: Point,
  b: Point,
  normal: Point,
  width: number,
): boolean {
  // One-sided band, in DOCUMENT coordinates (normal points outside).
  const ab = subtract(b, a);
  const lengthSquared = ab.x ** 2 + ab.y ** 2;
  if (lengthSquared <= EPSILON) return false;
  const ap = subtract(point, a);
  const t = (ap.x * ab.x + ap.y * ab.y) / lengthSquared;
  if (t < 0 || t > 1) return false;
  const outward = ap.x * normal.x + ap.y * normal.y;
  return outward >= -EPSILON && outward <= width + EPSILON;
}

function insideTriangle(p: Point, a: Point, b: Point, c: Point): boolean {
  const d1 = cross(subtract(b, a), subtract(p, a));
  const d2 = cross(subtract(c, b), subtract(p, b));
  const d3 = cross(subtract(a, c), subtract(p, c));
  return (d1 >= -EPSILON && d2 >= -EPSILON && d3 >= -EPSILON) ||
    (d1 <= EPSILON && d2 <= EPSILON && d3 <= EPSILON);
}

function polygonOutsideStrokeHit(
  vertices: readonly Point[],
  point: Point,
  width: number,
  join: "round" | "bevel" | "miter",
  miterLimit: number,
): boolean {
  if (vertices.length < 3 || width <= 0) return false;
  // Do not accept the interior as an OUTSIDE stroke. It is already
  // selectable under CorelDRAW's default Treat as Filled behavior.
  if (isPointInClosedPolygon(vertices, point)) return false;
  const orientation = Math.sign(areaTwice(vertices));
  if (orientation === 0) return false;
  const n = vertices.length;
  const normals: Point[] = [];
  const tangents: Point[] = [];
  for (let i = 0; i < n; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % n];
    const delta = subtract(b, a);
    const length = Math.hypot(delta.x, delta.y);
    if (length <= EPSILON) return false;
    const direction = multiply(delta, 1 / length);
    tangents.push(direction);
    normals.push({ x: orientation * direction.y, y: -orientation * direction.x });
    if (onSegmentStrip(point, a, b, normals[i], width)) return true;
  }

  for (let i = 0; i < n; i++) {
    const v = vertices[i];
    const prev = (i + n - 1) % n;
    const turn = cross(tangents[prev], tangents[i]) * orientation;
    if (turn <= EPSILON) continue; // Concave corner has no outer join.
    const p0 = add(v, multiply(normals[prev], width));
    const p1 = add(v, multiply(normals[i], width));
    if (insideTriangle(point, v, p0, p1)) return true;
    if (join === "round") {
      // The round cap occupies the disk sector outside this corner.
      const diff = subtract(point, v);
      if (Math.hypot(diff.x, diff.y) <= width + EPSILON) {
        const inArc = cross(normals[prev], diff) * orientation >= -EPSILON &&
          cross(diff, normals[i]) * orientation >= -EPSILON;
        if (inArc) return true;
      }
    }
    if (join !== "miter") continue;
    // Offset-line intersection is the miter tip. SVG miterLimit is
    // distance from centerline / half the SVG stroke width (= width here).
    const denominator = cross(tangents[prev], tangents[i]);
    if (Math.abs(denominator) <= EPSILON) continue;
    const distance = cross(subtract(p1, p0), tangents[i]) / denominator;
    const tip = add(p0, multiply(tangents[prev], distance));
    if (Math.hypot(tip.x - v.x, tip.y - v.y) <= miterLimit * width + EPSILON &&
        insideTriangle(point, p0, tip, p1)) return true;
  }
  return false;
}

function localVertices(item: ShapeItem): Point[] {
  const { width, height } = item.size;
  if (width <= 0 || height <= 0) return [];
  let local: Point[];
  switch (item.type) {
    case "rectangle":
      local = [
        { x: 0, y: 0 }, { x: width, y: 0 },
        { x: width, y: height }, { x: 0, y: height },
      ];
      break;
    case "polygon":
      local = [...getPolygonVertices(item)];
      break;
    case "star":
      local = [...getStarVertices(item)];
      break;
    case "ellipse": {
      // Sample the true ellipse after its affine transform. The bounded
      // subdivision avoids treating its bounding rectangle as painted.
      const segments = 512;
      local = Array.from({ length: segments }, (_, i) => {
        const angle = (2 * Math.PI * i) / segments;
        return {
          x: width / 2 + (width / 2) * Math.cos(angle),
          y: height / 2 + (height / 2) * Math.sin(angle),
        };
      });
      break;
    }
  }
  return local;
}

/** Hit outside ink, not the visual bounding rectangle. */
export function hitTestOutsideStroke(
  item: ShapeItem,
  point: Point,
  zoom = 1,
): boolean {
  const stroke = item.stroke;
  if (!stroke || stroke.position !== "outside" ||
      stroke.color.trim().toLowerCase() === "none" ||
      !Number.isFinite(zoom) || zoom <= 0) return false;
  if (stroke.mode === "hairline") {
    const width = 1 / zoom;
    return polygonOutsideStrokeHit(
      localVertices(item).map((p) => transformPoint(item.transform, p)),
      point, width, stroke.join, stroke.miterLimit);
  }
  // Normal: DesignNext model (C-4-F stretch fix). The ring is LOCAL
  // (width / hypot(a, b)) and scaled by the transform, so test the pointer in
  // local space; affine maps preserve ring membership.
  const width = stroke.width / designNextStrokeScale(item.transform);
  if (!Number.isFinite(width) || width <= 0) return false;
  let localPoint: Point;
  try {
    localPoint = transformPoint(invertMatrix(item.transform), point);
  } catch {
    return false;
  }
  return polygonOutsideStrokeHit(localVertices(item), localPoint, width,
    stroke.join, stroke.miterLimit);
}
