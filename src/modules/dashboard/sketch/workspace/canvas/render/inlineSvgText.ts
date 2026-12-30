import { createElement, type ReactElement } from "react";

// SVG images cannot use the page's web fonts and clip glyphs at their viewport.
// Rebuild simple lettering with React. Never mount arbitrary imported markup.
export function inlineSvgText(markup: string): ReactElement | null {
  if (!/<text\b/.test(markup) || typeof DOMParser === "undefined") return null;
  const root = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
  if (root.nodeName !== "svg") return null;

  function read(node: Element, depth: number): ReactElement | null {
    if (depth > 32) return null;
    const tag = node.nodeName;
    if (depth && tag !== "g" && tag !== "text") return null;
    const props: Record<string, string> = {};
    for (const { name, value } of Array.from(node.attributes)) {
      if (["xmlns", "id", "data-normalized", "aria-label"].includes(name)) continue;
      if (!depth && ["overflow", "preserveAspectRatio", "viewBox", "width", "height"].includes(name)) continue;
      if (!allowed.has(name)) return null;
      if ((name === "stroke" || name === "fill") && !/^(#[\da-f]{3,8}|[a-z]+|rgba?\([\d.,% /]+\))$/i.test(value)) return null;
      props[name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = value;
    }
    const children = Array.from(node.childNodes).filter(n => n.nodeType === 1) as Element[];
    if (tag === "text") {
      return children.length ? null : createElement("text", props, node.textContent);
    }
    if (children.length !== 1) return null;
    const child = read(children[0], depth + 1);
    return child && createElement("g", props, child);
  }
  return read(root, 0);
}

const allowed = new Set([
  "transform", "x", "y", "dx", "dy", "textLength", "lengthAdjust",
  "font-family", "font-weight", "font-size", "font-style", "letter-spacing",
  "direction", "unicode-bidi", "text-anchor", "dominant-baseline", "opacity",
  "fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity",
  "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin",
  "stroke-miterlimit", "paint-order",
]);
