import type { Point } from "@/modules/dashboard/sketch/domain/documents";

/**
 * Sketch Shapes — Closed SVG path from vertices
 *
 * قالب همان قالب DesignNext است: "M x,y L x,y ... Z"
 * (یک Subpath، همیشه بسته با Z، بدون نقطه تکراری انتهایی).
 *
 * تفاوت با DesignNext: اعداد گرد نمی‌شوند (DesignNext با shapeNum دو رقم اعشار
 * نگه می‌دارد) تا Path و Bounding Box دقیقاً از یک هندسه بیایند.
 * اگر رأس‌ها قبلاً به دو رقم گرد شده باشند، خروجی بایت‌به‌بایت با DesignNext یکی است.
 */

function formatNumber(value: number): string {
  // -0 → "0" (String(-0) is already "0"; kept explicit for clarity)
  return Object.is(value, -0) ? "0" : String(value);
}

export function verticesToClosedPath(vertices: readonly Point[]): string {
  if (!Array.isArray(vertices) || vertices.length < 3) {
    throw new Error("At least three vertices are required");
  }

  const parts: string[] = [];

  vertices.forEach((point, i) => {
    if (
      !point ||
      typeof point.x !== "number" ||
      typeof point.y !== "number" ||
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y)
    ) {
      throw new Error("Invalid point");
    }

    parts.push(
      (i ? "L" : "M") + formatNumber(point.x) + "," + formatNumber(point.y),
    );
  });

  return parts.join(" ") + " Z";
}
