import type { DisplayUnit } from "@/modules/dashboard/sketch/domain/documents";

import type { ViewportState } from "./viewport";

export type RulerAxis = "horizontal" | "vertical";

export interface RulerTick {
  // مقدار درجه در واحد نمایشی
  value: number;

  // مختصات درجه در واحد داخلی سند (px)
  documentPosition: number;

  // موقعیت درجه روی صفحه (CSS px)
  screenPosition: number;

  // درجه اصلی یا فرعی
  major: boolean;

  // فقط درجات اصلی برچسب دارند
  label?: string;
}

export interface RulerResult {
  axis: RulerAxis;
  unit: DisplayUnit;
  majorStep: number;
  ticks: RulerTick[];
}

export interface RulerOptions {
  minMajorSpacing?: number;
}

const PX_PER_INCH = 96;
const MAX_TICKS = 10000;
const SUBDIVISIONS = 5;

const UNIT_TO_PX: Record<DisplayUnit, number> = {
  mm: PX_PER_INCH / 25.4,
  cm: PX_PER_INCH / 2.54,
  inch: PX_PER_INCH,
};

function assertFinitePositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid ${name}`);
  }
}

/**
 * گرد کردن فاصله درجات به بالا
 * با دنباله استاندارد 1، 2، 5، 10.
 */
function niceStep(value: number): number {
  assertFinitePositive(value, "step");

  const power = Math.pow(10, Math.floor(Math.log10(value)));

  const normalized = value / power;

  const multiplier =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return multiplier * power;
}

function formatLabel(value: number): string {
  if (Math.abs(value) < 1e-12) {
    return "0";
  }

  return String(Number(value.toPrecision(12)));
}

/**
 * تولید درجه‌های خط‌کش برای یک محور.
 *
 * مستقل از React، SVG و Canvas.
 */
export function buildRulerTicks(
  viewport: ViewportState,
  axis: RulerAxis,
  length: number,
  unit: DisplayUnit,
  options: RulerOptions = {},
): RulerResult {
  if (axis !== "horizontal" && axis !== "vertical") {
    throw new Error("Invalid ruler axis");
  }

  assertFinitePositive(viewport.zoom, "zoom");

  if (
    !Number.isFinite(viewport.offsetX) ||
    !Number.isFinite(viewport.offsetY)
  ) {
    throw new Error("Invalid viewport offset");
  }

  if (!Number.isFinite(length) || length < 0) {
    throw new Error("Invalid ruler length");
  }

  if (!(unit in UNIT_TO_PX)) {
    throw new Error("Invalid ruler unit");
  }

  const minSpacing = options.minMajorSpacing ?? 80;

  assertFinitePositive(minSpacing, "minMajorSpacing");

  const offset = axis === "horizontal" ? viewport.offsetX : viewport.offsetY;

  const pxPerUnit = UNIT_TO_PX[unit] * viewport.zoom;

  assertFinitePositive(pxPerUnit, "pxPerUnit");

  const majorStep = niceStep(minSpacing / pxPerUnit);

  const minorStep = majorStep / SUBDIVISIONS;

  assertFinitePositive(minorStep, "minorStep");

  if (length === 0) {
    return {
      axis,
      unit,
      majorStep,
      ticks: [],
    };
  }

  // محدوده قابل مشاهده در واحد انتخاب‌شده
  const startValue = -offset / pxPerUnit;
  const endValue = (length - offset) / pxPerUnit;

  const firstIndex = Math.ceil(startValue / minorStep - 1e-9);

  const lastIndex = Math.floor(endValue / minorStep + 1e-9);

  if (
    !Number.isSafeInteger(firstIndex) ||
    !Number.isSafeInteger(lastIndex) ||
    lastIndex - firstIndex + 1 > MAX_TICKS
  ) {
    throw new Error("Ruler tick range too large");
  }

  const ticks: RulerTick[] = [];

  for (let index = firstIndex; index <= lastIndex; index++) {
    const major = index % SUBDIVISIONS === 0;

    const rawValue = major
      ? (index / SUBDIVISIONS) * majorStep
      : index * minorStep;

    const value = rawValue === 0 ? 0 : rawValue;

    const documentPosition = value * UNIT_TO_PX[unit];

    const screenPosition = documentPosition * viewport.zoom + offset;

    // از درج درجه‌های خارج از محدوده
    // به دلیل خطای اعشاری جلوگیری می‌کند.
    if (screenPosition < -1e-7 || screenPosition > length + 1e-7) {
      continue;
    }

    ticks.push({
      value,
      documentPosition,
      screenPosition,
      major,
      ...(major ? { label: formatLabel(value) } : {}),
    });
  }

  return {
    axis,
    unit,
    majorStep,
    ticks,
  };
}
