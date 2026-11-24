import { pxToCorelUnits } from "./exportUnits";

export type ExportStyle =
  | {
      kind: "fill";
      className: string;
      hex: string;
    }
  | {
      kind: "stroke";
      className: string;
      hex: string;
      width: number;
    };

function normalizeColor(color: string): string {
  const value = color.trim().toUpperCase();

  if (/^#[0-9A-F]{3}$/.test(value)) {
    return (
      "#" +
      value
        .slice(1)
        .split("")
        .map((c) => c + c)
        .join("")
    );
  }

  if (/^#[0-9A-F]{6}$/.test(value)) {
    return value;
  }

  throw new Error(`Unsupported export color: ${color}`);
}

export function createExportStyleRegistry() {
  const classes: ExportStyle[] = [];

  const fills = new Map<string, string>();
  const strokes = new Map<string, string>();

  function registerFill(color: string | null): string | null {
    if (!color || color.toLowerCase() === "none") {
      return null;
    }

    const hex = normalizeColor(color);

    const cached = fills.get(hex);

    if (cached) return cached;

    const className = `fil${fills.size}`;

    fills.set(hex, className);

    classes.push({
      kind: "fill",
      className,
      hex,
    });

    return className;
  }

  function registerStroke(
    color: string | null,
    widthPx: number,
  ): string | null {
    if (
      !color ||
      color.toLowerCase() === "none" ||
      !Number.isFinite(widthPx) ||
      widthPx <= 0
    ) {
      return null;
    }

    const hex = normalizeColor(color);

    const width =
      Math.round(Math.max(0.01, pxToCorelUnits(widthPx)) * 100) / 100;

    const key = `${hex}:${width}`;

    const cached = strokes.get(key);

    if (cached) return cached;

    const className = `str${strokes.size}`;

    strokes.set(key, className);

    classes.push({
      kind: "stroke",
      className,
      hex,
      width,
    });

    return className;
  }

  return {
    registerFill,
    registerStroke,

    getStyles() {
      return {
        classes: classes.map((style) => ({ ...style })),
      };
    },
  };
}
