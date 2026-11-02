import type {
  Matrix2D,
  Point,
} from "@/modules/dashboard/sketch/domain/documents";

import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid ${name}`);
  }
}

export function assertMatrix(matrix: Matrix2D): void {
  for (const key of ["a", "b", "c", "d", "e", "f"] as const) {
    assertFinite(matrix[key], `matrix.${key}`);
  }
}

function assertPoint(point: Point): void {
  assertFinite(point.x, "point.x");
  assertFinite(point.y, "point.y");
}

/**
 * ضرب دو ماتریس:
 *
 * result = left * right
 *
 * روی یک نقطه ابتدا right
 * و سپس left اعمال می‌شود.
 */
export function multiplyMatrices(left: Matrix2D, right: Matrix2D): Matrix2D {
  assertMatrix(left);
  assertMatrix(right);

  const result: Matrix2D = {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,

    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,

    e: left.a * right.e + left.c * right.f + left.e,

    f: left.b * right.e + left.d * right.f + left.f,
  };

  assertMatrix(result);
  return result;
}

/**
 * اعمال ماتریس روی یک نقطه.
 */
export function transformPoint(matrix: Matrix2D, point: Point): Point {
  assertMatrix(matrix);
  assertPoint(point);

  const result = {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,

    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
  };

  assertPoint(result);
  return result;
}

/**
 * ماتریس جابه‌جایی.
 */
export function translationMatrix(dx: number, dy: number): Matrix2D {
  assertFinite(dx, "dx");
  assertFinite(dy, "dy");

  return {
    ...IDENTITY_MATRIX,
    e: dx,
    f: dy,
  };
}

/**
 * ماتریس Scale حول مبدأ.
 *
 * scale صفر مجاز نیست.
 * مقادیر منفی برای Flip قابل استفاده‌اند.
 */
export function scaleMatrix(sx: number, sy: number): Matrix2D {
  assertFinite(sx, "sx");
  assertFinite(sy, "sy");

  if (sx === 0 || sy === 0) {
    throw new Error("Scale cannot be zero");
  }

  return {
    a: sx,
    b: 0,
    c: 0,
    d: sy,
    e: 0,
    f: 0,
  };
}

/**
 * Scale حول نقطه مرجع مشترک.
 *
 * برای تغییر اندازه انتخاب چندگانه
 * استفاده خواهد شد.
 */
export function scaleMatrixAround(
  anchor: Point,
  sx: number,
  sy: number,
): Matrix2D {
  assertPoint(anchor);

  const scale = scaleMatrix(sx, sy);

  return multiplyMatrices(
    translationMatrix(anchor.x, anchor.y),
    multiplyMatrices(scale, translationMatrix(-anchor.x, -anchor.y)),
  );
}

/**
 * ماتریس چرخش.
 *
 * زاویه برحسب درجه است.
 */
export function rotationMatrix(angleDegrees: number): Matrix2D {
  assertFinite(angleDegrees, "angleDegrees");

  const radians = (angleDegrees * Math.PI) / 180;

  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    e: 0,
    f: 0,
  };
}

/**
 * چرخش حول نقطه مشخص.
 */
export function rotationMatrixAround(
  anchor: Point,
  angleDegrees: number,
): Matrix2D {
  assertPoint(anchor);

  return multiplyMatrices(
    translationMatrix(anchor.x, anchor.y),
    multiplyMatrices(
      rotationMatrix(angleDegrees),
      translationMatrix(-anchor.x, -anchor.y),
    ),
  );
}

/**
 * ترکیب یک Transform عمومی در فضای سند
 * با Transform محلی آیتم.
 *
 * result = worldTransform * itemTransform
 */
export function applyWorldTransform(
  itemTransform: Matrix2D,
  worldTransform: Matrix2D,
): Matrix2D {
  return multiplyMatrices(worldTransform, itemTransform);
}

/**
 * محاسبه معکوس ماتریس Transform.
 *
 * برای تبدیل مختصات سند به مختصات
 * محلی هر آیتم استفاده می‌شود.
 *
 * ماتریس غیرقابل‌معکوس پذیرفته نمی‌شود.
 */
export function invertMatrix(matrix: Matrix2D): Matrix2D {
  assertMatrix(matrix);

  const { a, b, c, d, e, f } = matrix;

  const det = a * d - b * c;

  if (!Number.isFinite(det) || det === 0) {
    throw new Error("Non-invertible matrix");
  }

  const inverse: Matrix2D = {
    a: d / det,
    b: -b / det,
    c: -c / det,
    d: a / det,
    e: (c * f - d * e) / det,
    f: (b * e - a * f) / det,
  };

  assertMatrix(inverse);

  return inverse;
}
