import svgpath from "svgpath";
import { parametricVertexProviders } from "../../../domain/shapes";
import { transformPoint } from "../../../domain/transform/matrix";
import type { SketchItem } from "../../../domain/documents";
import type { Point, Rect, SketchDocument } from "../../../domain/documents";
import { getRenderableSelectionIds, isItemEffectivelyVisible } from "../../../domain/groups/groupTree";
import { isGeometryBoundsSupported, resolveSketchGeometryBounds } from "../../../domain/transform/sketchBoundsResolver";
import { unionBounds } from "../../../domain/transform/bounds";

export interface MoveGuide { axis: "x" | "y"; value: number; from: number; to: number }
function snapPoints(item: SketchItem): Point[] {
  let local: readonly Point[] = [];
  if (item.type === "polygon") local = parametricVertexProviders.polygon(item);
  else if (item.type === "star") local = parametricVertexProviders.star(item);
  else if (item.type === "rectangle") local = [{x:0,y:0},{x:item.size.width,y:0},{x:item.size.width,y:item.size.height},{x:0,y:item.size.height}];
  else if (item.type === "svg") {
    const nodes: Point[] = [];
    for (const path of item.geometryPaths ?? []) svgpath(path).abs().iterate((segment, _index, x, y) => {
      const command = segment[0];
      if (command === "H") nodes.push({ x: Number(segment[1]), y });
      else if (command === "V") nodes.push({ x, y: Number(segment[1]) });
      else if (command !== "Z" && segment.length >= 3) nodes.push({ x: Number(segment[segment.length - 2]), y: Number(segment[segment.length - 1]) });
    });
    local = nodes;
  }
  return local.map(point => transformPoint(item.transform, point));
}
export function createMoveAlignment(document: SketchDocument, selectedIds: readonly string[], start?: Point) {
  const selected = new Set(getRenderableSelectionIds(document.items, selectedIds));
  const supported = document.items.filter(isGeometryBoundsSupported);
  const moving = unionBounds(supported.filter(item => selected.has(item.id)).map(resolveSketchGeometryBounds));
  const targets = supported.filter(item => !selected.has(item.id) && isItemEffectivelyVisible(document.items, item.id)).map(resolveSketchGeometryBounds);
  const stationary = supported.filter(item => !selected.has(item.id) && isItemEffectivelyVisible(document.items, item.id));
  const targetPoints = stationary.flatMap(snapPoints);
  const targetEdges = stationary.flatMap(item => {
    if (item.type !== "rectangle" && item.type !== "polygon" && item.type !== "star") return [];
    const points = snapPoints(item);
    return points.map((a, index) => ({ a, b: points[(index + 1) % points.length] }));
  });
  const movingPoints = supported.filter(item => selected.has(item.id)).flatMap(snapPoints);
  const sourcePoint = start ? movingPoints.reduce<Point | null>((best, point) => !best || Math.hypot(point.x-start.x,point.y-start.y) < Math.hypot(best.x-start.x,best.y-start.y) ? point : best, null) : null;
  return { moving, targets, targetPoints, targetEdges, sourcePoint };
}
export function resolveMoveAlignment(
  model: ReturnType<typeof createMoveAlignment>, delta: Point, tolerance: number, snap: boolean,
): { delta: Point; guides: MoveGuide[] } {
  if (!model.moving || ![delta.x, delta.y, tolerance].every(Number.isFinite) || tolerance <= 0) return { delta, guides: [] };
  if (snap && model.sourcePoint) {
    const source = { x: model.sourcePoint.x + delta.x, y: model.sourcePoint.y + delta.y };
    let nearest: Point | null = null;
    let distance = tolerance;
    for (const target of model.targetPoints) {
      const next = Math.hypot(target.x - source.x, target.y - source.y);
      if (next <= distance) { nearest = target; distance = next; }
    }
    for (const { a, b } of model.targetEdges) {
      const dx = b.x - a.x, dy = b.y - a.y;
      const lengthSquared = dx * dx + dy * dy;
      if (!lengthSquared) continue;
      const t = Math.max(0, Math.min(1, ((source.x - a.x) * dx + (source.y - a.y) * dy) / lengthSquared));
      const projected = { x: a.x + t * dx, y: a.y + t * dy };
      const next = Math.hypot(projected.x - source.x, projected.y - source.y);
      if (next < distance) { nearest = projected; distance = next; }
    }
    if (nearest) return {
      delta: { x: delta.x + nearest.x - source.x, y: delta.y + nearest.y - source.y },
      guides: [
        { axis: "x", value: nearest.x, from: nearest.y - tolerance * 2, to: nearest.y + tolerance * 2 },
        { axis: "y", value: nearest.y, from: nearest.x - tolerance * 2, to: nearest.x + tolerance * 2 },
      ],
    };
  }
  const moved = { ...model.moving, x: model.moving.x + delta.x, y: model.moving.y + delta.y };
  const anchors = (rect: Rect, axis: "x" | "y") => {
    const size = axis === "x" ? rect.width : rect.height;
    return [rect[axis], rect[axis] + size / 2, rect[axis] + size];
  };
  const result = { ...delta };
  const guides: MoveGuide[] = [];
  for (const axis of ["x", "y"] as const) {
    let best: { correction: number; value: number; target: Rect } | null = null;
    for (const target of model.targets) for (const value of anchors(target, axis)) {
      for (const source of anchors(moved, axis)) {
        const correction = value - source;
        if (Math.abs(correction) <= tolerance && (!best || Math.abs(correction) < Math.abs(best.correction))) best = { correction, value, target };
      }
    }
    if (!best) continue;
    if (snap) result[axis] += best.correction;
    const other = axis === "x" ? "y" : "x";
    const size = axis === "x" ? "height" : "width";
    guides.push({ axis, value: best.value, from: Math.min(moved[other], best.target[other]) - tolerance * 2, to: Math.max(moved[other] + moved[size], best.target[other] + best.target[size]) + tolerance * 2 });
  }
  return { delta: result, guides };
}
