import type { SketchSession } from "../application/editor/SketchSession";

export type ReferenceMode = "none" | "selection" | "all";

export async function designBrief(
  session: SketchSession,
  request: string,
  mode: ReferenceMode,
) {
  if (mode === "none") return request.trim();
  if (session.textEdit.getSnapshot())
    throw new Error("ابتدا ویرایش متن را تمام کنید.");
  const document = session.documentStore.getState().getDocument();
  const ids =
    mode === "selection" ? [...session.editorStore.getState().selectedIds] : [];
  if (mode === "selection" && !ids.length)
    throw new Error("ابتدا بخشی از طرح را انتخاب کنید.");
  const { exportItems } = await import("../commands/export/designNextAdapter");
  if (!exportItems(document, ids).length)
    throw new Error("طرح قابل‌مشاهده‌ای برای ارسال وجود ندارد.");
  const { exportDocumentToSvg } =
    await import("../commands/export/exportDocumentToSvg");
  const svg = await exportDocumentToSvg(document, ids);
  return request.trim() + "\nاز این طرح مرجع در طراحی استفاده کن.\n" + svg;
}

const tags = new Set(
  "svg g title desc defs linearGradient radialGradient stop path rect circle ellipse line polyline polygon text tspan".split(
    " ",
  ),
);
const attributes = new Set(
  "xmlns id width height viewBox preserveAspectRatio x y x1 y1 x2 y2 cx cy r rx ry fx fy dx dy d points transform fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-opacity stroke-dasharray opacity font-size font-weight font-family font-style text-anchor direction unicode-bidi dominant-baseline letter-spacing gradientUnits gradientTransform offset stop-color stop-opacity".split(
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
    ![
      "path",
      "rect",
      "circle",
      "ellipse",
      "line",
      "polyline",
      "polygon",
      "text",
    ].some((tag) => doc.getElementsByTagName(tag).length)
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
        (/url\s*\(/i.test(value) && !/^url\(#[\w-]+\)$/.test(value))
      )
        throw invalid;
    }
  }
  return svg;
}
