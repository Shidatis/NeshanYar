import type { ImportedSvgItem, SvgPaintPart } from "../../domain/documents";

export function paintElements(root: Element) {
  return Array.from(root.querySelectorAll<SVGGraphicsElement>(
    "path,polygon,polyline,rect,circle,ellipse,line,text,tspan",
  )).filter(el => !el.closest("defs,clipPath,mask,symbol,marker,pattern,[data-tp-frame='1']"));
}

function swatch(value: string) {
  const rgb = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(value);
  return rgb ? "#" + rgb.slice(1).map(n => Number(n).toString(16).padStart(2, "0")).join("") : value;
}

// Called while the importer's scoped SVG is mounted, before its host is removed.
export function readPaintParts(root: SVGSVGElement): SvgPaintPart[] {
  const inverse = root.getScreenCTM()?.inverse();
  const colors = new Map<string, string>();
  const paint = (value: string) => {
    if (!value || value === "none" || /^rgba\(.*,\s*0\)$/.test(value)) return null;
    const ref = /^url\(["']?#([^"')]+)["']?\)/.exec(value)?.[1];
    if (!ref) return { color: swatch(value) };
    if (!colors.has(ref)) {
      const stops = root.getElementById(ref)?.querySelectorAll("stop");
      const middle = stops?.[Math.floor(stops.length / 2)];
      colors.set(ref, middle ? swatch(getComputedStyle(middle).stopColor) : "#000000");
    }
    return { ref, color: colors.get(ref)! };
  };
  const elements = paintElements(root);
  return elements.flatMap((el, index) => {
    const css = getComputedStyle(el);
    if (css.display === "none" || css.visibility === "hidden") return [];
    const ctm = el.getScreenCTM();
    const local = inverse && ctm ? inverse.multiply(ctm) : null;
    const scale = local ? Math.hypot(local.a, local.b) : 1;
    if (!Number.isFinite(scale) || scale <= 0) return [];
    const fill = paint(css.fill);
    const line = paint(css.stroke);
    const length = css.strokeWidth;
    const vb = root.viewBox.baseVal;
    const units = length.endsWith("%")
      ? parseFloat(length) * Math.hypot(vb.width, vb.height) / Math.SQRT2 / 100
      : parseFloat(length);
    const width = units * scale;
    const join = css.strokeLinejoin;
    const part: SvgPaintPart = {
      index, scale, fill: fill?.color ?? null, fillRef: fill?.ref,
      strokeRef: line?.ref,
      stroke: line && width > 0 && Number.isFinite(width) ? {
        width, color: line.color, join: join === "round" || join === "bevel" ? join : "miter",
        miterLimit: Number(css.strokeMiterlimit) || 4, mode: "normal", position: "outside",
      } : null,
    };
    const data = el.getAttribute("d");
    if (elements.length === 1 && data && local && el.localName === "path") {
      const { a, b, c, d, e, f } = local;
      part.path = { d: data, matrix: { a, b, c, d, e, f },
        rule: css.fillRule === "evenodd" ? "evenodd" : "nonzero" };
    }
    return [part];
  });
}

export function summarizePaint(parts: SvgPaintPart[]): NonNullable<ImportedSvgItem["importedAppearance"]> {
  const fills = new Set(parts.map(p => p.fillRef ?? p.fill));
  return {
    parts, fill: parts.find(p => p.fill)?.fill ?? null,
    paintMode: fills.size > 1 ? "mixed" : "single",
    stroke: parts.find(p => p.stroke)?.stroke ?? null,
  };
}
