import svgpath from "svgpath";
import type { SketchDocument } from "../../domain/documents";

type Frame = { x: number; y: number; width: number; height: number };

// A matching bounding box alone could also be a logo, frame or compound path.
export function isPageRectangle(el: Element, frame: Frame | null) {
  if (!frame) return false;
  const { x, y, width, height } = frame;
  // Allow the one-unit origin shift from DesignNext serialization without
  // treating visibly inset artwork as a page background.
  const tolerance = Math.min(width, height) * 0.000006;
  const near = (a: number, b: number) => Math.abs(a - b) <= tolerance;
  let d = el.getAttribute("d") ?? "";
  if (el.localName === "rect") {
    if (Number(el.getAttribute("rx")) !== 0 || Number(el.getAttribute("ry")) !== 0) return false;
    const w = el.getAttribute("width"), h = el.getAttribute("height");
    const rw = w === "100%" ? width : Number(w), rh = h === "100%" ? height : Number(h);
    if (!(rw > 0 && rh > 0)) return false;
    d = `M${Number(el.getAttribute("x"))} ${Number(el.getAttribute("y"))}h${rw}v${rh}h${-rw}Z`;
  } else if (el.localName !== "path") return false;
  const path = svgpath(d).abs();
  for (let node: Node | null = el; node?.nodeType === 1; node = node.parentNode) {
    const transform = (node as Element).getAttribute("transform");
    if (transform) path.transform(transform);
  }
  const corners: number[] = [];
  let valid = true, closed = false;
  path.iterate((s, i, px, py) => {
    if (closed || (i === 0 && s[0] !== "M")) valid = false;
    if (s[0] === "Z" || s[0] === "z") {
      closed = true;
      return;
    }
    if (s[0] !== "L" && s[0] !== "H" && s[0] !== "V" && !(i === 0 && s[0] === "M")) {
      valid = false;
      return;
    }
    const a = s[0] === "V" ? px : s[1];
    const b = s[0] === "H" ? py : s[0] === "V" ? s[1] : s[2];
    if ((!near(a, x) && !near(a, x + width)) || (!near(b, y) && !near(b, y + height))) valid = false;
    if (i && !near(a, px) && !near(b, py)) valid = false;
    corners.push(Number(!near(a, x)) + 2 * Number(!near(b, y)));
  });
  if (corners.length === 5 && corners[0] === corners[4]) corners.pop();
  return valid && closed && corners.length === 4 && new Set(corners).size === 4;
}

// Older assistant sessions don't have the background id. Only consider the
// first auto-named layer, and verify its actual geometry in document space.
export function legacyAssistantBackground(doc: SketchDocument) {
  const first = doc.items.find(item => item.type !== "group");
  if (first?.type !== "svg" || first.assistantBackgroundId || first.name !== "طرح دستیار 1" ||
      !first.importedAppearance?.fill || first.importedAppearance.stroke) return;
  const root = new DOMParser().parseFromString(first.markup, "image/svg+xml").documentElement;
  const shapes = Array.from(root.querySelectorAll("rect,path,ellipse,circle,polygon,polyline,line,text,image,use"))
    .filter(el => !el.closest("defs,mask,clipPath,pattern,symbol"));
  if (shapes.length !== 1 || root.hasAttribute("transform")) return;
  const { a, b, c, d, e, f } = first.transform;
  root.setAttribute("transform", `matrix(${a} ${b} ${c} ${d} ${e} ${f})`);
  if (isPageRectangle(shapes[0], { x: 0, y: 0, width: doc.page.width, height: doc.page.height })) {
    return first.id;
  }
}
