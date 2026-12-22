import type { ImportedSvgItem, TextItem, TextGradient } from "../../domain/documents";
import { layoutText, TEXT_DEFAULT_FONT_FAMILY } from "../../domain/text/textMetrics";
import { multiplyMatrices, scaleMatrix, translationMatrix } from "../../domain/transform/matrix";
import { SKETCH_FONTS } from "../../constants/SketchFonts";

function editableFill(root: Element, value: string): { fill: string; textGradient?: TextGradient } | null {
  const ref = /^url\(['"]?#([^'"]+)['"]?\)$/.exec(value);
  if (!ref) return { fill: value };
  const gradient = Array.from(root.querySelectorAll("linearGradient, radialGradient"))
    .find((node) => node.id === ref[1]);
  if (!(gradient instanceof SVGLinearGradientElement || gradient instanceof SVGRadialGradientElement) ||
      gradient.hasAttribute("gradientTransform") ||
      gradient.getAttribute("gradientUnits") === "userSpaceOnUse" ||
      gradient.hasAttribute("href")) return null;
  const stops = Array.from(gradient.querySelectorAll("stop"), stop => ({
    offset: stop.offset.baseVal,
    color: stop.style.stopColor || stop.getAttribute("stop-color") || "black",
    opacity: Number(stop.style.stopOpacity || stop.getAttribute("stop-opacity") || 1),
  }));
  if (!stops.length || stops.some(s => !CSS.supports("color", s.color) ||
      !Number.isFinite(s.opacity))) return null;
  const coordinate = (name: string, fallback: number) => {
    const raw = gradient.getAttribute(name)?.trim();
    if (!raw) return fallback;
    return raw.endsWith("%") ? Number(raw.slice(0, -1)) / 100 : Number(raw);
  };
  const fill = stops[Math.floor(stops.length / 2)].color;
  if (gradient instanceof SVGRadialGradientElement) {
    const cx = coordinate("cx", 0.5), cy = coordinate("cy", 0.5);
    const fx = coordinate("fx", cx), fy = coordinate("fy", cy);
    const r = coordinate("r", 0.5), fr = coordinate("fr", 0);
    if (![cx, cy, fx, fy, r, fr].every(Number.isFinite)) return null;
    return { fill, textGradient: { kind: "radial", cx, cy, fx, fy, r, fr, stops } };
  }
  const x1 = coordinate("x1", 0), y1 = coordinate("y1", 0);
  const x2 = coordinate("x2", 1), y2 = coordinate("y2", 0);
  if (![x1, y1, x2, y2].every(Number.isFinite)) return null;
  return { fill, textGradient: { x1, y1, x2, y2, stops } };
}

// Only promote a standalone, single-run SVG text. Keep complex artwork intact.
export async function editableSvgText(item: ImportedSvgItem, assistant = /^طرح دستیار(?: \d+)?$/.test(item.name ?? "")): Promise<TextItem | null> {
  if (!/<text\b/.test(item.markup) || typeof DOMParser === "undefined") return null;
  const root = new DOMParser().parseFromString(item.markup, "image/svg+xml").documentElement;
  if (root.querySelector("style") || root.hasAttribute("style")) return null;
  const styles = ["fill", "font-family", "font-size", "letter-spacing", "direction",
    "text-anchor", "stroke", "stroke-width", "stroke-linejoin", "stroke-miterlimit"];
  const inherited = [...styles, "font-weight", "xml:lang"];
  const singleChild = (node: Element) => {
    const children = Array.from(node.children).filter(el => !["defs", "title", "desc"].includes(el.localName));
    return children.length === 1 ? children[0] : null;
  };
  // Mini SVGs retain presentation groups. Only unwrap a single chain, never siblings.
  let placement = item.transform;
  let el = singleChild(root);
  let parent: Element = root;
  while (el) {
    for (const key of inherited) {
      if (!el.hasAttribute(key) && parent.hasAttribute(key))
        el.setAttribute(key, parent.getAttribute(key)!);
    }
    if (!(el instanceof SVGGElement)) break;
    if (el.getAttributeNames().some(key => !["id", "xmlns", "style", "transform", ...inherited].includes(key))) return null;
    for (const prop of Array.from(el.style)) {
      if (!inherited.includes(prop)) return null;
      el.setAttribute(prop, el.style.getPropertyValue(prop));
    }
    const groupMatrix = el.transform.baseVal.consolidate()?.matrix;
    if (groupMatrix) placement = multiplyMatrices(placement, groupMatrix);
    parent = el;
    el = singleChild(parent);
  }
  if (!(el instanceof SVGTextElement)) return null;
  const span = el.children[0];
  if (assistant && el.children.length === 1 && span.localName === "tspan" &&
      !span.childElementCount && span.textContent?.trim() === el.textContent?.trim()) {
    for (const attr of Array.from(span.attributes)) {
      if (attr.name !== "xmlns") el.setAttribute(attr.name, attr.value);
    }
    el.textContent = span.textContent;
  }
  if (el.childElementCount && Array.from(el.children).some(child =>
    child.localName !== "tspan" || child.childElementCount || child.getAttributeNames().some(a => a !== "xmlns")
  )) return null;
  const part = item.importedAppearance?.parts?.[0];
  if (part?.strokeRef) return null;
  for (const prop of Array.from(el.style)) {
    if (!styles.includes(prop)) return null;
    el.setAttribute(prop, el.style.getPropertyValue(prop));
  }
  const fitWidth = el.hasAttribute("textLength") && (assistant || el.getAttribute("lengthAdjust") === "spacingAndGlyphs");
  const supported = ["xml:lang", "id", "xmlns", "x", "y", "transform", "aria-label", "style", ...styles];
  if (assistant) {
    supported.push("unicode-bidi", "dominant-baseline", "dx", "dy", "font-weight",
      "font-style", "stroke-linecap", "lengthAdjust", "xml:space");
    for (const key of ["opacity", "fill-opacity", "stroke-opacity"]) {
      if (Number(el.getAttribute(key)) === 1) supported.push(key);
    }
  }
  if (fitWidth) supported.push("textLength", "lengthAdjust");
  if (el.getAttribute("unicode-bidi") === "embed") supported.push("unicode-bidi");
  if (/^(400|700|normal|bold)$/.test(el.getAttribute("font-weight") ?? "")) supported.push("font-weight");
  if (el.getAttributeNames().some(name => !supported.includes(name))) return null;

  const text = el.textContent?.trim();
  // Resolve the first installed face even when the SVG uses natural text width.
  const fontFamily = el.getAttribute("font-family")?.split(",")
    .map(name => name.trim().replace(/^['"]|['"]$/g, ""))
    .map(name => name === "IranNastaliq" ? "IranNastaliq 3.04" : name)
    .find(name => SKETCH_FONTS.some(font => font.id === name)) ?? TEXT_DEFAULT_FONT_FAMILY;
  if (!text || /[\r\n]/.test(text)) return null;
  const number = (name: string) => Number(el.getAttribute(name)?.replace(/px$/, "") ?? 0);
  const x = number("x") + number("dx"), y = number("y") + number("dy");
  const fontSize = number("font-size"), letterSpacing = el.getAttribute("letter-spacing") === "normal" ? 0 : number("letter-spacing");
  if (![x, y, fontSize, letterSpacing].every(Number.isFinite) || fontSize <= 0) return null;
  const fill = el.getAttribute("fill") ?? root.getAttribute("fill") ?? "black";
  const paint = fill === "none" ? { fill: null } : editableFill(root, fill);
  if (!paint || (paint.fill !== null && !CSS.supports("color", paint.fill))) return null;
  if (!part && el.hasAttribute("stroke")) return null;
  const matrix = el.transform.baseVal.consolidate()?.matrix;
  if (matrix) placement = multiplyMatrices(placement, matrix);
  try {
    await document.fonts.load(fontSize + 'px "' + fontFamily + '"', text);
  } catch {
    return null;
  }
  // Measure with the same font as the curve exporter, including natural-width RTL text.
  const { whenDesignNextTextFontReady } = await import("../convert-to-curves/designNextTextLayout");
  const ready = await whenDesignNextTextFontReady(fontFamily);
  if (!ready && fitWidth && !assistant) return null;
  let baselineShift = 0;
  if (el.hasAttribute("dominant-baseline")) {
    const host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const probe = document.createElementNS("http://www.w3.org/2000/svg", "text");
    probe.textContent = text;
    probe.setAttribute("font-size", String(fontSize));
    probe.setAttribute("font-family", fontFamily);
    host.style.cssText = "position:fixed;visibility:hidden;pointer-events:none";
    host.appendChild(probe);
    document.body.appendChild(host);
    try {
      const top = probe.getBBox().y;
      probe.setAttribute("dominant-baseline", el.getAttribute("dominant-baseline")!);
      baselineShift = probe.getBBox().y - top;
    } finally {
      host.remove();
    }
  }
  const layout = layoutText({ text, fontFamily, fontSize, letterSpacing });
  const sx = fitWidth ? number("textLength") / layout.width : 1;
  if (!Number.isFinite(sx) || sx <= 0) return null;
  const anchor = el.getAttribute("text-anchor") ?? "start";
  const rtl = el.getAttribute("direction") === "rtl";
  const offset = anchor === "middle" ? layout.width / 2 :
    (anchor === "start") === rtl ? 0 : layout.width;
  return {
    id: item.id, name: text, visible: item.visible, parentId: item.parentId,
    type: "text", mode: "artistic", text, fontFamily, fontSize, letterSpacing,
    ...paint, stroke: part?.stroke ?? null,
    transform: multiplyMatrices(placement, multiplyMatrices(
      translationMatrix(x + sx * (offset - layout.anchorX), y + baselineShift - layout.entries[0].baseline),
      scaleMatrix(sx, 1),
    )),
  };
}
