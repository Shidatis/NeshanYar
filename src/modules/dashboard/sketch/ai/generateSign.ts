import { inspectDesignGeometry } from "./designGeometry";
import { readDesignSvg } from "./design";

export interface SignInput {
  widthCm: number;
  heightCm: number;
  businessName: string;
  businessNote: string;
  primaryColor: string | null;
  logoDescription: string | null;
}

export async function generateSign(
  input: SignInput,
  signal: AbortSignal,
  onRepair?: (count: number) => void,
) {
  const width = Number((input.widthCm * 10).toFixed(6));
  const height = Number((input.heightCm * 10).toFixed(6));
  if (![width, height].every((n) => Number.isFinite(n) && n > 0))
    throw new Error("ابعاد تابلو معتبر نیست.");
  const body = JSON.stringify({
    widthMm: width,
    heightMm: height,
    businessName: input.businessName.trim(),
    businessDescription: input.businessNote.trim(),
    primaryColor: input.primaryColor,
    generateLogo: input.logoDescription !== null,
    logoDescription: input.logoDescription?.trim(),
  });
  const response = await fetch("/api/sketch/design", {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body,
    signal,
  });
  const cost = response.headers.get("X-Design-Cost");
  if (cost) {
    try {
      const report = JSON.parse(decodeURIComponent(cost));
      console.info(
        `[Design AI] Estimated USD $${report.estimatedCostUsd.toFixed(8)}`,
        report,
      );
    } catch {
      console.warn("[Design AI] Invalid cost report");
    }
  }
  const text = await response.text();
  signal.throwIfAborted();
  if (!response.ok) {
    const message = response.headers
      .get("content-type")
      ?.startsWith("text/plain")
      ? text.trim().slice(0, 300)
      : "";
    throw new Error(
      response.status === 403
        ? "تولید طرح فقط روی localhost در محیط توسعه فعال است."
        : message || "تولید طرح ناموفق بود.",
    );
  }
  const svg = readDesignSvg(text);
  const root = new DOMParser().parseFromString(
    svg,
    "image/svg+xml",
  ).documentElement;
  const mm = (name: string) => {
    const value = root.getAttribute(name)?.trim();
    return value?.endsWith("mm") ? Number(value.slice(0, -2)) : NaN;
  };
  const box = root
    .getAttribute("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (
    mm("width") !== width ||
    mm("height") !== height ||
    !box ||
    box.length !== 4 ||
    box[0] !== 0 ||
    box[1] !== 0 ||
    box[2] !== width ||
    box[3] !== height
  )
    throw new Error("ابعاد طرح دریافتی با اندازه تابلو مطابقت ندارد.");
  const repaired = await inspectDesignGeometry(root, signal);
  signal.throwIfAborted();
  if (!repaired) return svg;
  const updated = readDesignSvg(new XMLSerializer().serializeToString(root));
  onRepair?.(repaired);
  return updated;
}
