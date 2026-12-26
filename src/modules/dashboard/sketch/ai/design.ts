const shapes = ["path", "rect", "circle", "ellipse", "polygon", "line", "polyline", "text"];
const tags = new Set(["svg", "g", "title", "desc", "defs", "tspan", ...shapes]);
const attributes = new Set(
  "xmlns id width height viewBox preserveAspectRatio x y cx cy r rx ry dx dy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-opacity stroke-dasharray opacity font-size font-weight font-family font-style text-anchor direction unicode-bidi dominant-baseline letter-spacing".split(
    " ",
  ),
);

function isDesignAttribute(tag: string, name: string, value: string) {
  if (tag === "line" && ["x1", "y1", "x2", "y2"].includes(name)) return true;
  if (name === "xml:space") return value === "preserve" || value === "default";
  if (name === "xmlns:xlink") return value === "http://www.w3.org/1999/xlink";
  if (["version", "role", "shape-rendering", "paint-order", "stroke-dashoffset"].includes(name)) return true;
  if (name === "xml:lang") return /^[a-z]{2,8}(-[a-z0-9]{1,8})*$/i.test(value);
  if (tag === "text") {
    if (name === "lengthAdjust")
      return value === "spacingAndGlyphs" || value === "spacing";
    if (name === "textLength") {
      const length = Number(value.replace(/px$/, ""));
      return (
        /^(?:\d+\.?\d*|\.\d+)(?:px)?$/.test(value) &&
        Number.isFinite(length) &&
        length > 0
      );
    }
  }
  return attributes.has(name);
}

export function readDesignSvg(raw: string) {
  const svg = raw
    .trim()
    .replace(/^```(?:svg|xml)?\s*/i, "")
    .replace(/```$/, "")
    .replace(/^\s*<\?xml\s+[^?]*\?>/i, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  const invalid = new Error(
    "خروجی SVG معتبر یا قابل پشتیبانی نیست. دوباره تلاش کنید.",
  );
  if (!svg.startsWith("<svg") || /<!|<\?/.test(svg)) throw invalid;
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  if (doc.documentElement.tagName !== "svg" || doc.getElementsByTagName("parsererror").length) throw invalid;
  let removedAria = false;
  for (const element of Array.from(doc.getElementsByTagName("*"))) {
    if (
      !tags.has(element.tagName) ||
      element.namespaceURI !== "http://www.w3.org/2000/svg"
    )
      throw new Error(`عنصر «${element.tagName}» در SVG دستیار پشتیبانی نمی‌شود.`);
    for (const { name, value } of Array.from(element.attributes)) {
      if (/^aria-[a-z]+$/i.test(name)) {
        element.removeAttribute(name);
        removedAria = true;
        continue;
      }
      if (
        !isDesignAttribute(element.tagName, name, value) ||
        /[\\;{}<>]|\/\*/.test(value) ||
        /url\s*\(/i.test(value)
      )
        throw new Error(`ویژگی «${name}» یا مقدار آن در عنصر «${element.tagName}» در SVG دستیار پشتیبانی نمی‌شود.`);
    }
  }
  if (!shapes.some(tag => doc.getElementsByTagName(tag).length)) throw invalid;
  return removedAria ? new XMLSerializer().serializeToString(doc.documentElement) : svg;
}
