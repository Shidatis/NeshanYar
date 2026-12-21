export type DiagnosticImage = { label: string; svg: string };

export function readPricingDiagnostic(error: unknown) {
  const failure = error as {
    message?: unknown;
    body?: { nesting?: unknown };
  } | null;
  const images: DiagnosticImage[] = [];
  let overview: string | undefined;
  let message: string | undefined;

  function visit(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;
    const node = value as Record<string, unknown>;
    if (!message && typeof node.message === "string" && node.message.trim())
      message = node.message.trim();

    const valid = (svg: unknown): svg is string =>
      typeof svg === "string" && /^<svg(?:\s|>)/i.test(svg.trim());
    overview ??= [node.fullDebugSvg, node.fullDebugSvgs]
      .flat()
      .find(valid)
      ?.trim();
    for (const svg of [node.debugSvg, node.debugSvgs].flat()) {
      if (valid(svg)) images.push({ label: "نمای نزدیک خطا", svg: svg.trim() });
    }
    for (const child of Object.values(node)) {
      if (child && typeof child === "object") visit(child);
    }
  }

  visit(failure?.body?.nesting);
  if (images.length > 1) {
    images.forEach((image, index) => {
      image.label = `تقاطع ${(index + 1).toLocaleString("fa-IR")}`;
    });
  }
  if (overview) images.unshift({ label: "نمای کلی تابلو", svg: overview });
  if (!images.length) return null;
  const fallback =
    typeof failure?.message === "string" ? failure.message.trim() : "";
  return { images, message: message || fallback || "محاسبهٔ قیمت انجام نشد." };
}
