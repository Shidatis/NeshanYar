import { loadScript } from "../domain/text/curves/vectorRuntime";

interface Shape {
  children?: Shape[];
  closed: boolean;
  fillRule: string;
  length: number;
  area: number;
  bounds: { x: number; y: number; width: number; height: number };
  getIntersections(): unknown[];
  resolveCrossings(): Shape;
  getPathData(matrix: undefined, precision: number): string;
  contains(point: number[]): boolean;
}
interface Paper {
  PaperScope: new () => {
    setup(size: number[]): void;
    CompoundPath: new (data: string) => Shape;
    remove(): void;
  };
  activate(): void;
}

function inherited(el: Element, key: string, fallback: string) {
  for (
    let node: Node | null = el;
    node?.nodeType === 1;
    node = node.parentNode
  ) {
    const value = (node as Element).getAttribute(key)?.trim();
    if (value && value !== "inherit") return value.toLowerCase();
  }
  return fallback;
}

function dataFor(el: Element) {
  if (el.tagName === "path") return el.getAttribute("d") ?? "";
  const points = el
    .getAttribute("points")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (
    !points ||
    points.length < 6 ||
    points.length % 2 ||
    !points.every(Number.isFinite)
  )
    return "";
  return "M" + points.join(" ") + "Z";
}

// Only split a single crossing into two simple filled lobes. Never turn
// strokes into closed outlines or separate compound paths with holes.
function split(shape: Shape, Path: new (data: string) => Shape, data: string) {
  const copy = new Path(data);
  for (const child of copy.children ?? []) child.closed = true;
  const parts = copy.resolveCrossings().children;
  if (parts?.length !== 2 || parts.some((p) => !p.closed || !Math.abs(p.area)))
    return;
  const paths = parts.map((p) => p.getPathData(undefined, 10));
  const checked = paths.map((d) => new Path(d));
  if (checked.some((p) => p.getIntersections().length)) return;
  const length = checked.reduce((sum, p) => sum + p.length, 0);
  if (!(Math.abs(shape.length - length) <= shape.length * 1e-6)) return;
  const b = shape.bounds;
  // Sample the original fill and both serialized parts in local coordinates.
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 32; j++) {
      const pt = [
        b.x + (b.width * (i + 0.37)) / 32,
        b.y + (b.height * (j + 0.61)) / 32,
      ];
      const count = checked.filter((p) => p.contains(pt)).length;
      if (count > 1 || shape.contains(pt) !== (count === 1)) return;
    }
  return paths;
}

export async function inspectDesignGeometry(
  root: Element,
  signal: AbortSignal,
) {
  const nodes = ["path", "polygon"].flatMap((tag) =>
    Array.from(root.getElementsByTagName(tag)),
  );
  if (!nodes.length) return 0;
  await loadScript("/lib/paper/paper-full.min.js");
  signal.throwIfAborted();
  const paper = (window as Window & { paper?: Paper }).paper;
  if (!paper) throw new Error("موتور بررسی هندسه بارگذاری نشد.");
  const scope = new paper.PaperScope();
  let repaired = 0;
  try {
    scope.setup([1, 1]);
    for (const [index, el] of nodes.entries()) {
      const label = el.getAttribute("id") || el.tagName + " #" + (index + 1);
      const data = dataFor(el);
      const shape = new scope.CompoundPath(data);
      if (!data || !shape.children?.length)
        throw new Error(`هندسه شکل «${label}» قابل بررسی نیست.`);
      const fill = inherited(el, "fill", "black") !== "none";
      const stroke = inherited(el, "stroke", "none") !== "none";
      shape.fillRule = inherited(el, "fill-rule", "nonzero");
      // SVG closes open subpaths implicitly for filling only.
      if (fill) for (const child of shape.children) child.closed = true;
      const hits = shape.getIntersections().length;
      if (!hits) continue;
      const paths =
        fill && !stroke && hits === 1 && shape.children.length === 1
          ? split(shape, scope.CompoundPath, data)
          : undefined;
      if (!paths)
        throw new Error(
          `شکل «${label}» خودتقاطع دارد و اصلاح مطمئن آن ممکن نشد. طرح به بوم منتقل نشد.`,
        );
      const doc = el.ownerDocument;
      const group = doc.createElementNS(root.namespaceURI, "g");
      if (el.hasAttribute("id"))
        group.setAttribute("id", el.getAttribute("id")!);
      for (const d of paths) {
        const part = doc.createElementNS(root.namespaceURI, "path");
        for (const attr of Array.from(el.attributes))
          if (!["points", "d", "id"].includes(attr.name))
            part.setAttribute(attr.name, attr.value);
        part.setAttribute("d", d);
        group.appendChild(part);
      }
      el.parentNode!.replaceChild(group, el);
      repaired++;
    }
    return repaired;
  } finally {
    paper.activate();
    scope.remove();
  }
}
