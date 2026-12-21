import svgpath from "svgpath";

import type { Matrix2D, Point, Rect, Stroke } from "../documents";
import { boundsFromPoints } from "./bounds";
import { designNextStrokeScale } from "./strokeScale";
import { visualStrokeRadius, type VisualBoundsOptions } from "./visualBounds";

const IDENTITY: Matrix2D = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const packedCache = new WeakMap<readonly Point[][], Float64Array[]>();

function packedContours(paths: readonly string[]): Float64Array[] {
  const contours = flattenPathContours(paths) as Point[][];
  let packed = packedCache.get(contours);
  if (!packed) {
    packed = contours
      .filter((contour) => contour.length > 0)
      .map((contour) => {
        const array = new Float64Array(contour.length * 2);
        contour.forEach((point, i) => {
          array[2 * i] = point.x;
          array[2 * i + 1] = point.y;
        });
        return array;
      });
    packedCache.set(contours, packed);
  }
  return packed;
}

/**
 * Stage 3: VisualBounds of an editable vector (converted text / curves) from
 * its real path geometry, like the polygon / star outline extents, instead of
 * padding the path box by width x miterLimit. Curves are flattened finely
 * (<= 2 degrees of turn per chord, chord error <= 2e-5 x the path diagonal), every
 * contour then uses the exact straight-edge join extents of
 * transformedStrokedVertexBounds (Inside / Outside, Hairline / Normal,
 * miter limit / bevel / round, anisotropic local stroke).
 */
type Contour = readonly Point[];

const MAX_TURN_PER_SEGMENT = (2 * Math.PI) / 180;
const MAX_DEPTH = 16;
const contourCache = new WeakMap<readonly string[], Contour[]>();

function turnAngle(points: readonly Point[]): number {
  let turn = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const ax = points[i].x - points[i - 1].x,
      ay = points[i].y - points[i - 1].y;
    const bx = points[i + 1].x - points[i].x,
      by = points[i + 1].y - points[i].y;
    if ((!ax && !ay) || (!bx && !by)) continue;
    turn += Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
  }
  return turn;
}

function split(control: readonly Point[]): [Point[], Point[]] {
  const mid = (p: Point, q: Point) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  if (control.length === 3) {
    const a = mid(control[0], control[1]),
      b = mid(control[1], control[2]),
      m = mid(a, b);
    return [
      [control[0], a, m],
      [m, b, control[2]],
    ];
  }
  const ab = mid(control[0], control[1]),
    bc = mid(control[1], control[2]),
    cd = mid(control[2], control[3]);
  const abc = mid(ab, bc),
    bcd = mid(bc, cd),
    m = mid(abc, bcd);
  return [
    [control[0], ab, abc, m],
    [m, bcd, cd, control[3]],
  ];
}

function flatness(control: readonly Point[]): number {
  let dd = 0;
  for (let i = 1; i < control.length - 1; i++)
    dd = Math.max(
      dd,
      Math.hypot(
        control[i - 1].x - 2 * control[i].x + control[i + 1].x,
        control[i - 1].y - 2 * control[i].y + control[i + 1].y,
      ),
    );
  return dd;
}

/**
 * Adaptive de Casteljau subdivision: a piece becomes one chord once its
 * control polygon (which bounds the curve's turn) turns <= 2 degrees and its
 * chord error is below the tolerance.
 */
function flattenCurve(
  control: readonly Point[],
  tolerance: number,
  out: Point[],
  depth = 0,
): void {
  if (
    depth >= MAX_DEPTH ||
    (turnAngle(control) <= MAX_TURN_PER_SEGMENT &&
      0.75 * flatness(control) <= tolerance)
  ) {
    out.push(control[control.length - 1]);
    return;
  }
  const [left, right] = split(control);
  flattenCurve(left, tolerance, out, depth + 1);
  flattenCurve(right, tolerance, out, depth + 1);
}

/** Local contours of the path data (absolute, arcs as cubic curves). */
export function flattenPathContours(paths: readonly string[]): Contour[] {
  const cached = contourCache.get(paths);
  if (cached) return cached;
  const raw: Point[][] = [];
  let all: Point[] = [];
  const segments: Array<{ type: string; control: Point[] }> = [];
  for (const d of paths) {
    let current: Point = { x: 0, y: 0 };
    let start: Point = current;
    svgpath(d)
      .abs()
      .unarc()
      .unshort()
      .iterate((segment) => {
        const [type, ...v] = segment as [string, ...number[]];
        switch (type) {
          case "M":
            current = start = { x: v[0], y: v[1] };
            segments.push({ type: "M", control: [current] });
            break;
          case "L":
            current = { x: v[0], y: v[1] };
            segments.push({ type: "L", control: [current] });
            break;
          case "H":
            current = { x: v[0], y: current.y };
            segments.push({ type: "L", control: [current] });
            break;
          case "V":
            current = { x: current.x, y: v[0] };
            segments.push({ type: "L", control: [current] });
            break;
          case "Q":
            segments.push({
              type: "Q",
              control: [current, { x: v[0], y: v[1] }, { x: v[2], y: v[3] }],
            });
            current = { x: v[2], y: v[3] };
            break;
          case "C":
            segments.push({
              type: "C",
              control: [
                current,
                { x: v[0], y: v[1] },
                { x: v[2], y: v[3] },
                { x: v[4], y: v[5] },
              ],
            });
            current = { x: v[4], y: v[5] };
            break;
          case "Z":
            segments.push({ type: "Z", control: [] });
            current = start;
            break;
        }
      });
    segments.push({ type: "Z", control: [] });
  }
  for (const s of segments) all = all.concat(s.control);
  const box = all.length ? boundsFromPoints(all) : { width: 0, height: 0 };
  const tolerance = Math.max(1e-9, Math.hypot(box.width, box.height) * 2e-5);
  let contour: Point[] = [];
  const flush = () => {
    if (contour.length) raw.push(contour);
    contour = [];
  };
  for (const s of segments) {
    if (s.type === "M") {
      flush();
      contour.push(s.control[0]);
    } else if (s.type === "L") {
      contour.push(s.control[0]);
    } else if (s.type === "Q" || s.type === "C") {
      if (!contour.length) contour.push(s.control[0]);
      flattenCurve(s.control, tolerance, contour);
    } else {
      flush();
    }
  }
  flush();
  // Coincident points up to floating-point noise (a relative "c" ending a
  // contour lands 1e-14 off its start) would give a zero-length edge with a
  // meaningless direction, hence a bogus miter tip.
  const epsilon = Math.max(1e-12, Math.hypot(box.width, box.height) * 1e-9);
  const same = (p: Point, q: Point) =>
    Math.abs(p.x - q.x) <= epsilon && Math.abs(p.y - q.y) <= epsilon;
  const contours = raw.map((points) => {
    const unique: Point[] = [];
    for (const point of points) {
      const last = unique[unique.length - 1];
      if (!last || !same(last, point)) unique.push(point);
    }
    while (unique.length > 1 && same(unique[0], unique[unique.length - 1]))
      unique.pop();
    return unique;
  });
  contourCache.set(paths, contours);
  return contours;
}

interface Extents {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * Same candidate set as transformedStrokedVertexBounds (vertex, both edge
 * normal offsets, the miter tip below the limit), accumulated without
 * allocations: glyph runs carry tens of thousands of flattened vertices and
 * the resize solver asks for the envelope several times per pointer move.
 */
function accumulateContour(
  points: Float64Array,
  radius: number,
  join: Stroke["join"],
  miterLimit: number,
  matrix: Matrix2D,
  out: Extents,
): void {
  const n = points.length / 2;
  const { a, b, c, d, e, f } = matrix;
  const add = (x: number, y: number) => {
    const wx = a * x + c * y + e,
      wy = b * x + d * y + f;
    if (wx < out.minX) out.minX = wx;
    if (wx > out.maxX) out.maxX = wx;
    if (wy < out.minY) out.minY = wy;
    if (wy > out.maxY) out.maxY = wy;
  };
  for (let i = 0; i < n; i++) add(points[2 * i], points[2 * i + 1]);
  if (!radius || n < 2) return;
  if (n === 2) {
    // Degenerate two-point contour: a butt-capped segment.
    let ux = points[2] - points[0],
      uy = points[3] - points[1];
    const length = Math.hypot(ux, uy);
    ux /= length;
    uy /= length;
    for (let i = 0; i < 2; i++)
      for (const sign of [-1, 1])
        add(points[2 * i] - sign * radius * uy, points[2 * i + 1] + sign * radius * ux);
    return;
  }
  let bx = points[0] - points[2 * (n - 1)],
    by = points[1] - points[2 * (n - 1) + 1];
  const bl = Math.hypot(bx, by);
  bx /= bl;
  by /= bl;
  for (let i = 0; i < n; i++) {
    const x = points[2 * i],
      y = points[2 * i + 1];
    const j = i + 1 === n ? 0 : i + 1;
    let ax = points[2 * j] - x,
      ay = points[2 * j + 1] - y;
    const al = Math.hypot(ax, ay);
    ax /= al;
    ay /= al;
    // Edge normal offsets on both sides, for the edge before and after.
    add(x + radius * by, y - radius * bx);
    add(x - radius * by, y + radius * bx);
    add(x + radius * ay, y - radius * ax);
    add(x - radius * ay, y + radius * ax);
    if (join === "miter") {
      const cross = bx * ay - by * ax;
      const denominator = 1 + bx * ax + by * ay;
      if (Math.abs(cross) >= 1e-12 && denominator > 1e-12) {
        const sign = -Math.sign(cross);
        const mx = (-sign * (by + ay)) / denominator;
        const my = (sign * (bx + ax)) / denominator;
        // SVG falls back to bevel when the miter ratio exceeds the limit.
        if (Math.hypot(mx, my) <= miterLimit) add(x + radius * mx, y + radius * my);
      }
    }
    bx = ax;
    by = ay;
  }
}

/** Outer painted extents of closed vector contours with the item's stroke. */
export function transformedStrokedPathBounds(
  paths: readonly string[],
  transform: Matrix2D,
  stroke: Stroke | null,
  options: VisualBoundsOptions,
): Rect | null {
  const hairline = stroke?.mode === "hairline";
  // One local flattening serves every transform (the resize solver changes
  // the matrix on each step). For a hairline the 2 degree turn grows with the
  // anisotropy k of the matrix; its reach is one CSS pixel, so the join error
  // stays below (1 / cos(k degrees) - 1) CSS px (0.022 px for k = 12).
  const contours = packedContours(paths);
  const worldRadius = visualStrokeRadius(stroke, options);
  const out: Extents = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  const join = stroke?.join ?? "miter";
  const miterLimit = stroke?.miterLimit ?? 4;
  // Normal: DesignNext model, local stroke (width / hypot(a, b)) scaled with
  // the geometry. Hairline: fixed CSS pixels around the world-space contour.
  const radius = hairline
    ? worldRadius
    : worldRadius / designNextStrokeScale(transform);
  const round = join === "round" && radius > 0;
  const reach = round ? 0 : radius * Math.max(1, miterLimit);
  const reachX = hairline ? reach : reach * Math.hypot(transform.a, transform.c);
  const reachY = hairline ? reach : reach * Math.hypot(transform.b, transform.d);
  // Conservative world box of each contour (its local box corners plus the
  // largest join reach). Contours whose box lies inside the extents found so
  // far cannot move them: in a glyph run only the outer glyphs are measured.
  const boxes = contours.map((local) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < local.length; i += 2) {
      if (local[i] < x0) x0 = local[i];
      if (local[i] > x1) x1 = local[i];
      if (local[i + 1] < y0) y0 = local[i + 1];
      if (local[i + 1] > y1) y1 = local[i + 1];
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) {
      const wx = transform.a * x + transform.c * y + transform.e;
      const wy = transform.b * x + transform.d * y + transform.f;
      if (wx < minX) minX = wx;
      if (wx > maxX) maxX = wx;
      if (wy < minY) minY = wy;
      if (wy > maxY) maxY = wy;
    }
    return { minX: minX - reachX, minY: minY - reachY, maxX: maxX + reachX, maxY: maxY + reachY };
  });
  const order = contours.map((_, i) => i);
  const extreme = (pick: (i: number) => number) =>
    order.reduce((best, i) => (pick(i) > pick(best) ? i : best), 0);
  const first = new Set(
    contours.length
      ? [
          extreme((i) => -boxes[i].minX),
          extreme((i) => -boxes[i].minY),
          extreme((i) => boxes[i].maxX),
          extreme((i) => boxes[i].maxY),
        ]
      : [],
  );
  for (const index of [...first, ...order.filter((i) => !first.has(i))]) {
    const local = contours[index];
    const box = boxes[index];
    if (
      box.minX >= out.minX &&
      box.maxX <= out.maxX &&
      box.minY >= out.minY &&
      box.maxY <= out.maxY
    )
      continue;
    if (hairline && radius > 0) {
      const world = new Float64Array(local.length);
      for (let i = 0; i < local.length; i += 2) {
        world[i] = transform.a * local[i] + transform.c * local[i + 1] + transform.e;
        world[i + 1] = transform.b * local[i] + transform.d * local[i + 1] + transform.f;
      }
      accumulateContour(world, round ? 0 : radius, join, miterLimit, IDENTITY, out);
    } else {
      accumulateContour(local, round ? 0 : radius, join, miterLimit, transform, out);
    }
  }
  if (!Number.isFinite(out.minX)) return null;
  // Round joins: Minkowski sum with a disk; affine support uses row norms.
  const rx = round ? radius * (hairline ? 1 : Math.hypot(transform.a, transform.c)) : 0;
  const ry = round ? radius * (hairline ? 1 : Math.hypot(transform.b, transform.d)) : 0;
  return {
    x: out.minX - rx,
    y: out.minY - ry,
    width: out.maxX - out.minX + 2 * rx,
    height: out.maxY - out.minY + 2 * ry,
  };
}
