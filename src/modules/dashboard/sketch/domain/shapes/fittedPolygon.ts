import type { Point } from "@/modules/dashboard/sketch/domain/documents";

/**
 * Sketch Shapes — Fitted Regular Polygon / Star
 *
 * انتقال خالص منطق هندسی DesignNext:
 *   public/js/designnext/tools/designs-shapes.js
 *   polygonPathDFitted(w, h, count, startAngle, innerRatio)  (خط ۴۸ تا ۷۵)
 *
 * (همین الگوریتم در io/designs-export.js → gkPolygonFittedD، خط ۳۵۷۱، هم تکرار شده است.)
 *
 * الگوریتم بدون تغییر:
 * 1. رأس‌ها روی دایره واحد ساخته می‌شوند؛ از startAngle با گام 2π/total،
 *    total = count برای چندضلعی و count*2 برای ستاره.
 * 2. در ستاره، رأس‌های فرد (i % 2 === 1) روی شعاع innerRatio قرار می‌گیرند.
 * 3. AABB رأس‌ها محاسبه و رأس‌ها جداگانه در X و Y طوری نگاشت می‌شوند
 *    که AABB دقیقاً [0,width] × [0,height] را پر کند (Fit غیر یکنواخت).
 *
 * تفاوت عمدی فقط در سریال‌سازی است: DesignNext هنگام ساخت رشته d هر عدد را با
 * shapeNum به دو رقم اعشار گرد می‌کند؛ این تابع رأس‌های دقیق (گردنشده) را برمی‌گرداند.
 *
 * بدون وابستگی به DOM، React، Zustand، Canvas یا Paper.js.
 */

/** زاویه شروع تأییدشده DesignNext: اولین رأس بالای شکل (y رو به پایین). */
export const DESIGNNEXT_START_ANGLE = -Math.PI / 2;

/** innerRatio ابزار ستاره DesignNext (SHAPE_DEFS.star). */
export const DESIGNNEXT_STAR_INNER_RATIO = 0.382;

function assertPositiveFinite(value: number, name: string): void {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid ${name}`);
  }
}

/**
 * رأس‌های چندضلعی منتظم (innerRatio = 0) یا ستاره (0 < innerRatio < 1)
 * که AABB آن‌ها دقیقاً [0,width] × [0,height] است.
 *
 * ترتیب رأس‌ها همان ترتیب DesignNext است (ساعتگرد روی صفحه، از رأس بالا).
 */
export function fittedRegularPolygonVertices(
  width: number,
  height: number,
  count: number,
  startAngle: number,
  innerRatio: number,
): readonly Point[] {
  assertPositiveFinite(width, "width");
  assertPositiveFinite(height, "height");

  if (!Number.isInteger(count) || count < 3) {
    throw new Error("Invalid vertex count");
  }

  if (typeof startAngle !== "number" || !Number.isFinite(startAngle)) {
    throw new Error("Invalid startAngle");
  }

  if (
    typeof innerRatio !== "number" ||
    !Number.isFinite(innerRatio) ||
    innerRatio < 0 ||
    innerRatio >= 1
  ) {
    throw new Error("Invalid innerRatio");
  }

  // ---- DesignNext polygonPathDFitted: unit-circle vertices (verbatim math) ----
  const total = innerRatio ? count * 2 : count;
  const step = (Math.PI * 2) / total;
  const pts: Point[] = [];

  for (let i = 0; i < total; i++) {
    const angle = startAngle + i * step;
    const k = innerRatio && i % 2 ? innerRatio : 1;
    pts.push({ x: k * Math.cos(angle), y: k * Math.sin(angle) });
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  // DesignNext: `maxX - minX || 1`. For count >= 3 the span is never 0,
  // so the fallback is unreachable after validation; kept for exact parity.
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;

  // ---- remap to [0,width] × [0,height] (same expression order as DesignNext) ----
  const vertices = pts.map((p) =>
    Object.freeze({
      x: ((p.x - minX) / bw) * width,
      y: ((p.y - minY) / bh) * height,
    }),
  );

  return Object.freeze(vertices);
}
