import svgpath from "svgpath";
import {
  isEditableVectorItem,
  type SketchDocument,
  type SketchDocumentChange,
  type SketchItem,
  type EditableVectorItem,
  type ImportedSvgItem,
  type Point,
  type Rect,
  type VectorPath,
} from "../domain/documents";
import {
  getStarVertices,
  getPolygonVertices,
  verticesToClosedPath,
} from "../domain/shapes";
import {
  invertMatrix,
  transformPoint,
  multiplyMatrices,
} from "../domain/transform/matrix";
import {
  createItemVisibilityResolver,
  expandGroupSelection,
  getOutermostGroupId,
} from "../domain/groups/groupTree";
import { measureTextLocalBounds } from "../domain/text/textMetrics";
import { createSketchId } from "../utils/createSketchId";
import { compoundTextPaths } from "./convert-to-curves/compoundTextPaths";
import { paintElements, summarizePaint } from "./import-svg/svgPaintParts";

interface NodeOnPath {
  point: Point;
  handleIn: Point;
  handleOut: Point;
  next: NodeOnPath;
}
interface Crossing {
  point: Point;
  path: Curve;
  offset: number;
  isCrossing(): boolean;
}
interface Curve {
  length: number;
  getPointAt(offset: number): Point | null;
  splitAt(offset: number): Curve | null;
  segments: NodeOnPath[];
  divideAt(offset: number): NodeOnPath | null;

  area: number;
  bounds: Rect;
  children?: Curve[];
  closed: boolean;
  clockwise: boolean;
  interiorPoint: Point;
  fillRule: string;
  contains(p: Point): boolean;
  getPathData(matrix?: undefined, precision?: number): string;
  reorient(nonZero: boolean, clockwise: boolean): Curve;
  intersect(other: Curve): Curve;
  subtract(other: Curve): Curve;
  getIntersections(other: Curve): Crossing[];
}
interface Scope {
  setup(size: [number, number]): void;
  remove(): void;
  CompoundPath: new (d: string) => Curve;
  Path: {
    Line: new (a: Point, b: Point) => Curve;
    Rectangle: new (rect: Rect) => Curve;
    Ellipse: new (rect: Rect) => Curve;
  };
}
export type PaperRuntime = { PaperScope: new () => Scope; activate(): void };
export function knifeEnd(a: Point, b: Point, snap: boolean) {
  if (!snap) return b;
  const dx = b.x - a.x,
    dy = b.y - a.y,
    step = Math.PI / 12;
  const angle = Math.round(Math.atan2(dy, dx) / step) * step,
    length = Math.hypot(dx, dy);
  return {
    x: a.x + length * Math.cos(angle),
    y: a.y + length * Math.sin(angle),
  };
}
function components(scope: Scope, shape: Curve): Curve[] {
  const paths = shape.reorient(shape.fillRule !== "evenodd", true).children ?? [
    shape,
  ];
  const shells = paths
    .filter((p) => p.clockwise)
    .sort((a, b) => a.area - b.area);
  const holes = paths.filter((p) => !p.clockwise);
  if (!holes.length)
    return shells.map(
      (p) => new scope.CompoundPath(p.getPathData(undefined, 10)),
    );
  const data = shells.map((p) => p.getPathData(undefined, 10));
  for (const hole of holes) {
    const i = shells.findIndex(
      (p) => p.contains(hole.interiorPoint) && p.area > Math.abs(hole.area),
    );
    if (i < 0) throw Error("Invalid contour");
    data[i] += hole.getPathData(undefined, 10);
  }
  return data.map((d) => new scope.CompoundPath(d));
}
// Split only complete spans of material under the dragged segment. At each
// cut endpoint, cross the seam and continue along the opposite contour.
function splitLocal(scope: Scope, shape: Curve, pairs: Crossing[][]): Curve[] {
  const copy = new scope.CompoundPath(shape.getPathData(undefined, 10));
  const nodes = new Map<Crossing, NodeOnPath>();
  for (const hit of pairs.flat().sort((a, b) => b.offset - a.offset)) {
    const index = shape.children!.indexOf(hit.path);
    const path = copy.children?.[index];
    if (!path) return [shape];
    const node =
      path.segments.find(
        ({ point }) =>
          Math.hypot(point.x - hit.point.x, point.y - hit.point.y) < 1e-7,
      ) ?? path.divideAt(hit.offset);
    if (!node) return [shape];
    nodes.set(hit, node);
  }
  const seams = new Map<NodeOnPath, NodeOnPath>();
  for (const [a, b] of pairs) {
    const from = nodes.get(a)!,
      to = nodes.get(b)!;
    seams.set(from, to);
    seams.set(to, from);
  }
  const visited = new Set<NodeOnPath>();
  let d = "";
  for (const path of copy.children ?? []) {
    for (const start of path.segments) {
      if (visited.has(start)) continue;
      let current = start;
      d += `M${start.point.x} ${start.point.y}`;
      do {
        if (visited.has(current)) return [shape];
        visited.add(current);
        const next = current.next;
        const p = current.point,
          q = next.point,
          h = current.handleOut,
          k = next.handleIn;
        d +=
          h.x || h.y || k.x || k.y
            ? `C${p.x + h.x} ${p.y + h.y} ${q.x + k.x} ${q.y + k.y} ${q.x} ${q.y}`
            : `L${q.x} ${q.y}`;
        current = seams.get(next) ?? next;
        if (current !== next) d += `L${current.point.x} ${current.point.y}`;
      } while (current !== start);
      d += "Z";
    }
  }
  const parts = components(scope, new scope.CompoundPath(d));
  const area = parts.reduce((sum, p) => sum + Math.abs(p.area), 0);
  return parts.length &&
    Math.abs(area - Math.abs(shape.area)) <= Math.max(1e-8, area * 1e-6)
    ? parts
    : [shape];
}
function split(scope: Scope, shape: Curve, a: Point, b: Point, onOverlap: () => void): Curve[] {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  const { x, y, width, height } = shape.bounds;
  const reach = 2 * (len + width + height + Math.hypot(x - a.x, y - a.y));
  const u = dx / len,
    v = dy / len;
  const at = (s: number, t: number) => ({
    x: a.x + u * s - v * t,
    y: a.y + v * s + u * t,
  });
  const hits = shape.getIntersections(
    new scope.Path.Line(at(-reach, 0), at(reach, 0)),
  );
  const project = (p: Point) => (p.x - a.x) * u + (p.y - a.y) * v;
  const crossings = hits
    .filter((hit) => hit.isCrossing())
    .sort((l, r) => project(l.point) - project(r.point));
  if (crossings.length < 2) return [shape];
  // An incomplete stroke on the front shape must not cut through to a
  // smaller object behind it. Gaps and holes are outside these intervals.
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    if (project(crossings[i].point) < len - 1e-7 && project(crossings[i + 1].point) > 1e-7) {
      onOverlap();
      break;
    }
  }
  if (
    crossings.some(
      (hit) => project(hit.point) < -1e-7 || project(hit.point) > len + 1e-7,
    )
  ) {
    const pairs: Crossing[][] = [];
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const left = crossings[i],
        right = crossings[i + 1];
      if (project(left.point) >= -1e-7 && project(right.point) <= len + 1e-7)
        pairs.push([left, right]);
    }
    return pairs.length ? splitLocal(scope, shape, pairs) : [shape];
  }
  const mask = new scope.CompoundPath(
    verticesToClosedPath([
      at(-reach, 0),
      at(reach, 0),
      at(reach, reach),
      at(-reach, reach),
    ]),
  );
  const halves = [shape.intersect(mask), shape.subtract(mask)];
  const area = Math.abs(shape.area);
  if (
    halves.some((h) => Math.abs(h.area) < 1e-9) ||
    Math.abs(halves.reduce((sum, h) => sum + Math.abs(h.area), 0) - area) >
      Math.max(area * 1e-6, 1e-8)
  )
    return [shape];
  return halves.flatMap((h) => components(scope, h));
}
// Older imports and SVG primitives don't have a cached path. Convert only
// the detached copy and retain its original ancestor transforms and paint.
function primitivePath(scope: Scope, root: Element, node: SVGGraphicsElement) {
  const n = (key: string) => Number(node.getAttribute(key) ?? 0);
  let data: string | null;
  switch (node.localName) {
    case "path": data = node.getAttribute("d"); break;
    case "rect":
      if (n("rx") || n("ry")) return null;
      data = new scope.Path.Rectangle({
        x: n("x"), y: n("y"), width: n("width"), height: n("height"),
      }).getPathData(undefined, 10);
      break;
    case "circle":
    case "ellipse": {
      const rx = n("r") || n("rx"), ry = n("r") || n("ry");
      data = new scope.Path.Ellipse({
        x: n("cx") - rx, y: n("cy") - ry, width: 2 * rx, height: 2 * ry,
      }).getPathData(undefined, 10);
      break;
    }
    case "line":
      data = `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`;
      break;
    case "polygon":
    case "polyline":
      data = "M" + node.getAttribute("points") + (node.localName === "polygon" ? "Z" : "");
      break;
    default: return null;
  }
  if (!data || /NaN|Infinity/.test(data)) return null;
  let matrix = new DOMMatrix();
  let rule: string | null = null;
  for (let el: Element | null = node; el && el !== root; el = el.parentElement) {
    if (!(el instanceof SVGGraphicsElement)) return null;
    const transform = el.transform.baseVal.consolidate();
    if (transform) matrix = DOMMatrix.fromMatrix(transform.matrix).multiply(matrix);
    rule ??= el.style.fillRule || el.getAttribute("fill-rule");
  }
  const { a, b, c, d, e, f } = matrix;
  return { d: data, matrix: { a, b, c, d, e, f },
    rule: rule === "evenodd" ? "evenodd" as const : "nonzero" as const };
}

// A compound stroke is one artwork item. Keep its subpaths together on
// each side of the cut, without connecting their endpoints or adding fill.
export function splitStrokePaths(scope: Scope, shape: Curve, a: Point, b: Point) {
  const line = new scope.Path.Line(a, b);
  const sides: [string[], string[]] = [[], []];
  let overlaps = false;
  let changed = false;
  const collect = (curve: Curve) => {
    const point = curve.getPointAt(curve.length / 2) ?? curve.segments[0]?.point;
    if (!point) return;
    const cross = (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
    sides[cross < 0 ? 1 : 0].push(curve.getPathData(undefined, 10));
  };
  for (const curve of [...(shape.children ?? [])]) {
    const offsets = curve.getIntersections(line).filter(hit => hit.isCrossing())
      .map(hit => hit.offset).sort((l, r) => r - l);
    if (curve.closed && offsets.length < 2) {
      overlaps ||= offsets.length > 0;
      collect(curve);
      continue;
    }
    // Opening a closed contour moves offset zero to the first cut.
    const origin = curve.closed ? offsets.pop()! : 0;
    if (curve.closed) curve.splitAt(origin);
    for (const original of offsets) {
      const offset = original - origin;
      if (offset <= 1e-8 || offset >= curve.length - 1e-8) continue;
      const tail = curve.splitAt(offset);
      if (tail) {
        changed = true;
        collect(tail);
      }
    }
    collect(curve);
  }
  const paths = changed && sides.every(side => side.length)
    ? sides.map(side => side.join(" ")) : [];
  return { paths, overlaps: overlaps || changed };
}

// Keep the original SVG paint servers and ancestor styles. Work in the
// path's own coordinates so transforms are not applied twice on export.
function cutImportedPath(scope: Scope, item: ImportedSvgItem, start: Point, end: Point) {
  const part = item.importedAppearance?.parts?.[0];
  if (!part || typeof DOMParser === "undefined") return null;
  const root = new DOMParser().parseFromString(item.markup, "image/svg+xml").documentElement;
  const elements = paintElements(root);
  if (elements.length !== 1) return null;
  let node = elements[part.index];
  if (!node || node.closest("[clip-path],[mask],[filter]")) return null;
  const geometry = part.path ?? primitivePath(scope, root, node);
  if (!geometry) return null;
  const { matrix, d, rule } = geometry;
  if (node.localName !== "path") {
    const path = root.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "path");
    for (const attr of Array.from(node.attributes)) {
      if (!/^(x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|points)$/.test(attr.name))
        path.setAttributeNS(attr.namespaceURI, attr.name, attr.value);
    }
    node.replaceWith(path);
    node = path;
  }
  const inverse = invertMatrix(matrix);
  const a = transformPoint(inverse, start), b = transformPoint(inverse, end);
  const shape = new scope.CompoundPath(d);
  const { x, y, width, height } = shape.bounds;
  const fragments: string[] = [];
  let overlaps = false;
  let changed = false;
  if (part.stroke && (!part.fill ||
      (shape.children?.every(curve => !curve.closed && Math.abs(curve.area) < 1e-9)))) {
    const result = splitStrokePaths(scope, shape, a, b);
    fragments.push(...result.paths);
    overlaps = result.overlaps;
    changed = fragments.length > 0;
  } else {
    if (shape.children?.some(c => !c.closed)) return null;
    shape.fillRule = rule;
    for (const contour of components(scope, shape)) {
      const results = split(scope, contour, a, b, () => { overlaps = true; });
      if (results.length > 1 || results[0] !== contour) changed = true;
      fragments.push(...results.map(curve => curve.getPathData(undefined, 10)));
    }
  }
  if (!changed) return { replacements: [], overlaps };

  // Freeze the original gradient coordinates before bounding boxes shrink.
  for (const gradient of Array.from(root.querySelectorAll("linearGradient,radialGradient"))) {
    if (gradient.getAttribute("gradientUnits") === "userSpaceOnUse" || !width || !height) continue;
    const radial = gradient.localName === "radialGradient";
    const defaults: Record<string, string> = radial
      ? { cx: ".5", cy: ".5", r: ".5" } : { x1: "0", y1: "0", x2: "1", y2: "0" };
    for (const key of [...Object.keys(defaults), "fx", "fy", "fr"]) {
      const value = gradient.getAttribute(key) ?? defaults[key];
      if (value) gradient.setAttribute(key, value.endsWith("%") ? String(parseFloat(value) / 100) : value);
    }
    gradient.setAttribute("gradientUnits", "userSpaceOnUse");
    gradient.setAttribute("gradientTransform",
      `translate(${x} ${y}) scale(${width} ${height}) ${gradient.getAttribute("gradientTransform") ?? ""}`);
  }
  const replacements = fragments.map((data, i) => {
    node.setAttribute("d", data);
    const { a, b, c, d, e, f } = matrix;
    const bounds = new scope.CompoundPath(svgpath(data).matrix([a,b,c,d,e,f]).toString()).bounds;
    const pad = Math.max(0.0001, (part.stroke?.width ?? 0) / part.scale * Math.hypot(a,b) / 2);
    const viewBox = { x: bounds.x - pad, y: bounds.y - pad,
      width: bounds.width + 2 * pad, height: bounds.height + 2 * pad };
    root.setAttribute("viewBox", Object.values(viewBox).join(" "));
    return { ...item, id: i ? createSketchId() : item.id, viewBox,
      markup: new XMLSerializer().serializeToString(root),
      importedAppearance: summarizePaint([{ ...part, path: { d: data, matrix, rule } }]) };
  });
  return { replacements, overlaps };
}

// Imported files store SVG user coordinates inside markup rather than vectorPaths.
function importedPaths(
  scope: Scope,
  item: Extract<SketchItem, { type: "svg" }>,
): VectorPath[] {
  if (typeof DOMParser === "undefined") return [];
  const root = new DOMParser().parseFromString(
    item.markup,
    "image/svg+xml",
  ).documentElement;
  if (
    root.localName !== "svg" ||
    root.querySelector(
      "parsererror,clipPath,mask,image,use,style,text,filter,linearGradient,radialGradient,[clip-path],[mask],[opacity]",
    )
  )
    return [];
  const paths: VectorPath[] = [];
  for (const node of Array.from(root.querySelectorAll("*"))) {
    if (["title", "desc", "g"].includes(node.localName)) continue;
    const n = (key: string) => Number(node.getAttribute(key) ?? 0);
    let d = node.getAttribute("d");
    if (node.localName === "rect" && !n("rx") && !n("ry")) {
      d = new scope.Path.Rectangle({
        x: n("x"),
        y: n("y"),
        width: n("width"),
        height: n("height"),
      }).getPathData(undefined, 10);
    } else if (node.localName === "ellipse" || node.localName === "circle") {
      const rx = n("r") || n("rx"),
        ry = n("r") || n("ry");
      d = new scope.Path.Ellipse({
        x: n("cx") - rx,
        y: n("cy") - ry,
        width: 2 * rx,
        height: 2 * ry,
      }).getPathData(undefined, 10);
    } else if (node.localName === "polygon") {
      d = "M" + node.getAttribute("points") + "Z";
    } else if (node.localName !== "path") return [];
    if (!d) return [];
    const path = svgpath(d);
    let fill: string | null = null,
      rule: string | null = null;
    for (let el: Element | null = node; el; el = el.parentElement) {
      const style = (el as SVGElement).style;
      if (
        style?.display === "none" ||
        el.getAttribute("display") === "none" ||
        style?.clipPath ||
        style?.opacity
      )
        return [];
      fill ??= style?.fill || el.getAttribute("fill");
      rule ??= style?.fillRule || el.getAttribute("fill-rule");
      const transform = el.getAttribute("transform");
      if (transform) path.transform(transform);
    }
    if (fill?.includes("url(")) return [];
    paths.push({
      d: path.toString(),
      fill:
        fill === "none"
          ? null
          : (fill ??
            (item.importedAppearance ? item.importedAppearance.fill : "#000")),
      fillRule: rule === "evenodd" ? "evenodd" : "nonzero",
    });
  }
  return paths;
}
function paths(scope: Scope, item: SketchItem): VectorPath[] {
  if (isEditableVectorItem(item))
    return item.convertedFromText
      ? compoundTextPaths(item.vectorPaths)
      : item.vectorPaths;
  switch (item.type) {
    case "rectangle":
    case "ellipse": {
      const box = { x: 0, y: 0, ...item.size };
      const shape =
        item.type === "rectangle"
          ? new scope.Path.Rectangle(box)
          : new scope.Path.Ellipse(box);
      return [{ d: shape.getPathData(undefined, 10), fill: item.fill }];
    }
    case "polygon":
    case "star":
      return [
        {
          d: verticesToClosedPath(
            item.type === "star"
              ? getStarVertices(item)
              : getPolygonVertices(item),
          ),
          fill: item.fill,
        },
      ];
    case "path":
      return [
        {
          d: item.geometry.d,
          fill: item.fill,
          fillRule: item.geometry.fillRule,
        },
      ];
    case "svg":
      if (!item.geometryPaths?.length) return importedPaths(scope, item);
      return item.importedAppearance?.paintMode === "single"
        ? (item.geometryPaths ?? []).map((d) => ({
            d,
            fill: item.importedAppearance!.fill,
          }))
        : [];
    default:
      return [];
  }
}
type Fragment = { curve: Curve; fill: VectorPath["fill"] };

function makePiece(
  item: SketchItem,
  fragments: Fragment[],
  id: string,
): EditableVectorItem {
  let x = Infinity,
    y = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  const vectorPaths = fragments.map(({ curve, fill }) => {
    const bounds = curve.bounds;
    x = Math.min(x, bounds.x);
    y = Math.min(y, bounds.y);
    right = Math.max(right, bounds.x + bounds.width);
    bottom = Math.max(bottom, bounds.y + bounds.height);
    return {
      d: curve.getPathData(undefined, 10),
      fill,
      fillRule: "nonzero" as const,
    };
  });
  const width = right - x,
    height = bottom - y;
  const pathsMarkup = vectorPaths
    .map(
      ({ d, fill }) =>
        `<path d="${d}" fill="${(fill ?? "none").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")}"/>`,
    )
    .join("");
  return {
    id,
    type: "svg",
    visible: true,
    parentId: item.parentId,
    transform: { ...item.transform },
    rotationDegrees: item.rotationDegrees,
    displayHairline: item.displayHairline,
    name: item.name,
    fill: vectorPaths[0].fill,
    stroke:
      "stroke" in item
        ? item.stroke
        : item.type === "svg"
          ? (item.importedAppearance?.stroke ?? null)
          : null,
    viewBox: { x, y, width, height },
    geometryPaths: vectorPaths.map(({ d }) => d),
    vectorPaths,
    markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${width} ${height}">${pathsMarkup}</svg>`,
  };
}

export function cutDocument(
  paper: PaperRuntime,
  doc: SketchDocument,
  selected: string[],
  start: Point,
  end: Point,
) {
  const scope = new paper.PaperScope();
  try {
    scope.setup([1, 1]);
    const visible = createItemVisibilityResolver(doc.items),
      allowed = new Set(expandGroupSelection(doc.items, selected));
    const byId = new Map(doc.items.map((i) => [i.id, i]));
    const pieces = new Map<string, ImportedSvgItem[]>();
    let automatic = selected.length === 0;
    let targetGroupId: string | undefined;
    // Match normal canvas picking: the front object is its outer group.
    // Once identified, restrict the rest of the scan to that group's members.
    const stopAtTarget = (item: SketchItem) => {
      if (!automatic) return false;
      if (!item.parentId) return true;
      targetGroupId = getOutermostGroupId(doc.items, item.id);
      for (const id of expandGroupSelection(doc.items, [targetGroupId])) allowed.add(id);
      automatic = false;
      return false;
    };
    let textHit = false,
      unsupported = false;
    // Each visible member gets its own crossing test.
    for (let index = doc.items.length - 1; index >= 0; index--) {
      const item = doc.items[index];
      if (
        item.type === "group" ||
        !visible(item.id) ||
        (!automatic && !allowed.has(item.id))
      )
        continue;
      let matrix = item.transform;
      for (let parent = item.parentId; parent;) {
        const group = byId.get(parent);
        if (!group) break;
        matrix = multiplyMatrices(group.transform, matrix);
        parent = group.parentId;
      }
      const inv = invertMatrix(matrix),
        a = transformPoint(inv, start),
        b = transformPoint(inv, end);
      if (Math.hypot(b.x - a.x, b.y - a.y) < 1e-7) continue;
      if (item.type === "text") {
        const box = measureTextLocalBounds(item);
        if (
          box &&
          new scope.Path.Rectangle(box).getIntersections(
            new scope.Path.Line(a, b),
          ).length
        )
          textHit = true;
        continue;
      }
      if (item.type === "svg" && !isEditableVectorItem(item)) {
        const result = cutImportedPath(scope, item, a, b);
        if (result) {
          if (result.replacements.length) pieces.set(item.id, result.replacements);
          if ((result.replacements.length || result.overlaps) && stopAtTarget(item)) break;
          continue;
        }
      }
      const source = paths(scope, item);
      if (!source.length) {
        if (
          item.type === "svg" &&
          new scope.Path.Rectangle(item.viewBox).getIntersections(
            new scope.Path.Line(a, b),
          ).length
        )
          unsupported = true;
        continue;
      }
      const retained: Fragment[] = [];
      const detached: Fragment[] = [];
      let changed = false;
      let overlaps = false;
      let invalid = false;
      for (const path of source) {
        let shape = new scope.CompoundPath(path.d);
        if (!shape.children?.length || shape.children.some((c) => !c.closed)) {
          invalid = true;
          break;
        }
        shape.fillRule = path.fillRule ?? "nonzero";
        if (isEditableVectorItem(item) && item.clipFrame)
          shape = shape.intersect(
            new scope.Path.Rectangle({ x: 0, y: 0, ...item.clipFrame }),
          );
        for (const part of components(scope, shape)) {
          const results = split(scope, part, a, b, () => { overlaps = true; });
          if (results.length > 1 || results[0] !== part) changed = true;
          // Keep the largest piece of each cut contour with the untouched
          // contours, including dots and other letters in converted text.
          const main = results.reduce((best, curve) =>
            Math.abs(curve.area) > Math.abs(best.area) ? curve : best,
          );
          for (const curve of results) {
            (curve === main ? retained : detached).push({
              curve,
              fill: path.fill,
            });
          }
        }
      }
      if (invalid) {
        unsupported = true;
        continue;
      }
      if (!changed) {
        if (overlaps && stopAtTarget(item)) break;
        continue;
      }
      const replacements: EditableVectorItem[] = [];
      for (const [index, fragments] of [
        retained,
        ...detached.map((part) => [part]),
      ].entries()) {
        const piece = makePiece(
          item,
          fragments,
          index === 0 ? item.id : createSketchId(),
        );
        replacements.push(piece);
      }
      pieces.set(item.id, replacements);
      if (stopAtTarget(item)) break;
    }
    // Rebuild in document order so each cut stays in its original layer.
    const originals = doc.items.filter(item => pieces.has(item.id));
    const change: SketchDocumentChange | null = pieces.size ? {
      remove: originals.map(item => item.id),
      add: originals.flatMap(original => pieces.get(original.id)!.map(item => ({ item }))),
      reorder: doc.items.flatMap(item => pieces.get(item.id)?.map(piece => piece.id) ?? [item.id]),
    } : null;
    return { change, textHit, unsupported, targetGroupId };
  } finally {
    // Paper constructors use the active scope, even when called by Weld.
    paper.activate();
    scope.remove();
  }
}
