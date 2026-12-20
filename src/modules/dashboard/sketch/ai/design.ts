const tags = new Set(
  "svg g title desc defs path rect circle ellipse polygon text tspan".split(
    " ",
  ),
);
const attributes = new Set(
  "xmlns id width height viewBox preserveAspectRatio x y cx cy r rx ry dx dy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-opacity stroke-dasharray opacity font-size font-weight font-family font-style text-anchor direction unicode-bidi dominant-baseline letter-spacing".split(
    " ",
  ),
);

function isDesignAttribute(tag: string, name: string, value: string) {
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
    .trim();
  const invalid = new Error(
    "خروجی SVG معتبر یا قابل پشتیبانی نیست. دوباره تلاش کنید.",
  );
  if (!svg.startsWith("<svg") || /<!|<\?/.test(svg)) throw invalid;
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  if (
    doc.documentElement.tagName !== "svg" ||
    !["path", "rect", "circle", "ellipse", "polygon", "text"].some(
      (tag) => doc.getElementsByTagName(tag).length,
    )
  )
    throw invalid;
  for (const element of Array.from(doc.getElementsByTagName("*"))) {
    if (
      !tags.has(element.tagName) ||
      element.namespaceURI !== "http://www.w3.org/2000/svg"
    )
      throw invalid;
    for (const { name, value } of Array.from(element.attributes)) {
      if (
        !isDesignAttribute(element.tagName, name, value) ||
        /[\\;{}<>]|\/\*/.test(value) ||
        /url\s*\(/i.test(value)
      )
        throw invalid;
    }
  }
  return svg;
}
