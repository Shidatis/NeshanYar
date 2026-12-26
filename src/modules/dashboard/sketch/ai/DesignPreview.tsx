import { useCallback } from "react";
import { svgFontFamily } from "../commands/import-svg/svgFontFamily";
import { resolveTextFontFamilyCss } from "../domain/text/textMetrics";
import { readDesignSvg } from "./design";
import { strokeGuidePx } from "../workspace/canvas/render/canvasStroke";

function watchPreviewStrokes(root: SVGSVGElement, documentWidth: number) {
  const strokes = Array.from(root.querySelectorAll<SVGGraphicsElement>(
    "path,rect,circle,ellipse,polygon,line,polyline,text,tspan",
  )).filter(node => {
    const stroke = node.closest("[stroke]")?.getAttribute("stroke");
    return stroke && stroke !== "none";
  });
  if (!strokes.length) return;
  const observer = new ResizeObserver(() => {
    const m = root.getScreenCTM();
    const zoom = m && documentWidth > 0 && root.viewBox.baseVal.width > 0
      ? Math.hypot(m.a, m.b) * root.viewBox.baseVal.width / documentWidth
      : 0;
    const widths = strokes.map(node => {
      const m = node.getScreenCTM();
      const scale = m && Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      const width = node.closest("[stroke-width]")?.getAttribute("stroke-width") ?? "1";
      const units = Number(width.replace(/px$/, ""));
      if (!scale || !(units > 0)) return "";
      const guide = zoom ? strokeGuidePx(units * scale / zoom) : 1;
      return units * scale < guide ? String(guide / scale) : "";
    });
    strokes.forEach((node, i) => { node.style.strokeWidth = widths[i]; });
  });
  observer.observe(root);
  return () => observer.disconnect();
}

export default function DesignPreview({
  svg, alt, className,
}: {
  svg: string;
  alt: string;
  className: string;
}) {
  const mount = useCallback((host: HTMLDivElement | null) => {
    if (!host) return;
    // Keep SVG IDs and styles isolated while sharing the editor's web fonts.
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    try {
      const doc = new DOMParser().parseFromString(readDesignSvg(svg), "image/svg+xml");
      const root = doc.documentElement as unknown as SVGSVGElement;
      const documentWidth = root.width.baseVal.value;
      root.setAttribute("width", "100%");
      root.setAttribute("height", "100%");
      // Resolve inherited weights before resetting the parent text face.
      for (const text of Array.from(root.querySelectorAll("text, tspan")).reverse()) {
        const family = text.closest("[font-family]")?.getAttribute("font-family");
        const weight = text.closest("[font-weight]")?.getAttribute("font-weight");
        const face = svgFontFamily(family ?? null, weight);
        text.setAttribute("font-family", resolveTextFontFamilyCss(face));
        // The editor stores each real font face as its own family.
        text.setAttribute("font-weight", "400");
      }
      const preview = document.importNode(root, true);
      shadow.replaceChildren(preview);
      return watchPreviewStrokes(preview, documentWidth);
    } catch {
      // Older history entries outside the supported subset stay image-only.
      const image = new Image();
      image.alt = "";
      image.style.cssText = "width:100%;height:100%;object-fit:contain";
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      shadow.replaceChildren(image);
    }
  }, [svg]);

  return <div ref={mount} role="img" aria-label={alt || undefined} aria-hidden={!alt} className={className} />;
}
