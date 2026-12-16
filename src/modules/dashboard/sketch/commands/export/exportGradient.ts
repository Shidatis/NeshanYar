import type { Matrix2D } from "../../domain/documents";

// The exporter bakes paths into document coordinates. Apply the same mapping
// to the paint server, rebuilding only gradient attributes and color stops.
export function exportGradient(source: Element, shape: SVGGraphicsElement, world: Matrix2D, id: string) {
  if (!(source instanceof SVGLinearGradientElement || source instanceof SVGRadialGradientElement)) return null;
  const ns = "http://www.w3.org/2000/svg";
  const result = document.createElementNS(ns, source.localName);
  result.setAttribute("id", id);
  result.setAttribute("gradientUnits", "userSpaceOnUse");
  const relative = source.getAttribute("gradientUnits") !== "userSpaceOnUse";
  let matrix = DOMMatrix.fromMatrix(world);
  if (relative) {
    const b = shape.getBBox();
    matrix = matrix.translate(b.x, b.y).scale(b.width, b.height);
  }
  const transforms = source.gradientTransform.baseVal;
  for (let i = 0; i < transforms.numberOfItems; i++) {
    matrix = matrix.multiply(transforms.getItem(i).matrix);
  }
  result.setAttribute("gradientTransform", matrix.toString());
  const coords = source instanceof SVGLinearGradientElement
    ? { x1: 0, y1: 0, x2: 1, y2: 0 }
    : { cx: 0.5, cy: 0.5, r: 0.5, fx: null, fy: null, fr: null };
  for (const [name, fallback] of Object.entries(coords)) {
    const raw = source.getAttribute(name)?.trim();
    if (!raw && fallback == null) continue;
    const value = !raw ? fallback : raw.endsWith("%") && relative
      ? Number(raw.slice(0, -1)) / 100 : Number(raw);
    if (Number.isFinite(value)) result.setAttribute(name, String(value));
  }
  const spread = source.getAttribute("spreadMethod");
  if (spread === "reflect" || spread === "repeat") result.setAttribute("spreadMethod", spread);
  let fallback = "";
  for (const stop of source.querySelectorAll("stop")) {
    const style = getComputedStyle(stop);
    const color = style.stopColor || stop.getAttribute("stop-color") || "black";
    if (!CSS.supports("color", color)) return null;
    const node = document.createElementNS(ns, "stop");
    node.setAttribute("offset", String(stop.offset.baseVal));
    node.setAttribute("stop-color", color);
    node.setAttribute("stop-opacity", style.stopOpacity || stop.getAttribute("stop-opacity") || "1");
    result.append(node);
    fallback ||= color;
  }
  return fallback ? { id, fallback, markup: new XMLSerializer().serializeToString(result) } : null;
}
