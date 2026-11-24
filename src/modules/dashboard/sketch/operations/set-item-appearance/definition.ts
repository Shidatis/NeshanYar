import { isEditableVectorItem, type EditableVectorItem } from "@/modules/dashboard/sketch/domain/documents";
import { STROKE_POSITIONS } from "@/constants/constants";
import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import type {
  Fill,
  Stroke,
  StrokeJoin,
  StrokePosition,
} from "@/modules/dashboard/sketch/domain/documents/appearance";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

export type SetItemAppearancePayload =
  | { ids: string[]; target: "fill"; value: string | null }
  | { ids: string[]; target: "stroke-color"; value: string | null }
  | { ids: string[]; target: "stroke-width"; value: number }
  | { ids: string[]; target: "stroke-join"; value: StrokeJoin }
  | { ids: string[]; target: "stroke-position"; value: StrokePosition }
  | { ids: string[]; target: "stroke-mode"; value: "hairline" | "normal" };
/**
 * Item types whose fill/stroke the Canvas renderer draws today.
 * Stage 40-D: text (whole-item fill clears charFills, DesignNext
 * applyFillFromPanel without a saved range; stroke = outside text stroke).
 */
export const APPEARANCE_EDITABLE_TYPES = [
  "rectangle",
  "ellipse",
  "polygon",
  "star",
  "text",
] as const;

type EditableShape =
  | Extract<
      SketchItem,
      {
        type: (typeof APPEARANCE_EDITABLE_TYPES)[number];
      }
    >
  | EditableVectorItem;

export function isAppearanceEditable(
  item: SketchItem,
): item is EditableShape {
  return (
    isEditableVectorItem(item) ||
    (APPEARANCE_EDITABLE_TYPES as readonly string[])
      .includes(item.type)
  );
}

/**
 * Accepted color format: #rgb or #rrggbb (the format of the project
 * COLORS list and the color Combobox option ids). Case-insensitive.
 */
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR.test(value);
}

/** Canonical form for comparison: lowercase #rrggbb. */
export function normalizeHexColor(value: string): string {
  const hex = value.toLowerCase();
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return hex;
}

/** Color equality (null = no color); non-hex strings compare exactly. */
export function sameColor(a: string | null, b: string | null): boolean {
  if (a === null || b === null) return a === b;
  if (isValidHexColor(a) && isValidHexColor(b)) {
    return normalizeHexColor(a) === normalizeHexColor(b);
  }
  return a === b;
}

const JOINS: readonly StrokeJoin[] = ["miter", "round", "bevel"];

function parsePayload(payload: unknown): SetItemAppearancePayload | null {
  if (!payload || typeof payload !== "object") return null;

  const { ids, target, value } = payload as {
    ids?: unknown;
    target?: unknown;
    value?: unknown;
  };

  if (!Array.isArray(ids) || ids.length === 0) return null;
  if (!ids.every((id) => typeof id === "string" && id.trim() !== "")) {
    return null;
  }
  if (new Set(ids).size !== ids.length) return null;

  const list = ids as string[];

  switch (target) {
    case "fill":
    case "stroke-color":
      if (value !== null && !isValidHexColor(value)) return null;
      return { ids: list, target, value: value as string | null };

    case "stroke-width":
      if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
        return null;
      }
      return { ids: list, target, value };

    case "stroke-join":
      if (!JOINS.includes(value as StrokeJoin)) return null;
      return { ids: list, target, value: value as StrokeJoin };

    case "stroke-position":
      if (!STROKE_POSITIONS.some((position) => position.id === value)) {
        return null as unknown as SetItemAppearancePayload;
      }

      return {
        ids: list,
        target,
        value: value as StrokePosition,
      };
    case "stroke-mode":
      if (value !== "hairline" && value !== "normal") {
        return null;
      }
      return { ids: list, target, value };

    default:
      return null;
  }
}

function nextFill(item: EditableShape, value: Fill): Fill | undefined {
  return sameColor(item.fill, value) ? undefined : value;
}

/** Whole-item fill of text also drops per-character colors. */
function nextItemWithFill(
  item: EditableShape,
  value: Fill,
): EditableShape | undefined {
  if (isEditableVectorItem(item)) {
    const unchanged =
      sameColor(item.fill, value) &&
      item.vectorPaths.every((path) =>
        sameColor(path.fill, value),
      );

    if (unchanged) return undefined;

    return {
      ...item,
      fill: value,
      vectorPaths: item.vectorPaths.map((path) => ({
        ...path,
        fill: value,
      })),
    };
  }

  if (
    item.type === "text" &&
    Array.isArray(item.charFills)
  ) {
    return {
      ...item,
      fill: value,
      charFills: null,
    };
  }

  const fill = nextFill(item, value);

  return fill !== undefined
    ? { ...item, fill }
    : undefined;
}

/**
 * Returns the next stroke, or undefined when nothing changes.
 * Never mutates the previous stroke object.
 */
export function nextStroke(
  stroke: Stroke | null,
  payload: Exclude<SetItemAppearancePayload, { target: "fill" }>,
): Stroke | null | undefined {
  switch (payload.target) {
    case "stroke-color": {
      if (payload.value === null) {
        return stroke === null ? undefined : null;
      }
      if (stroke === null) {
        // Recreate from the project default, only the color changes.
        const base = createDefaultShapeAppearance().stroke;
        if (!base) return undefined;
        return { ...base, color: payload.value };
      }
      if (sameColor(stroke.color, payload.value)) return undefined;
      return { ...stroke, color: payload.value };
    }

    case "stroke-width": {
      // Width needs an existing stroke; removal is "stroke-color: null".
      if (stroke === null) return undefined;
      // An explicit numeric width makes a hairline a normal stroke.
      if (stroke.mode === "normal" && stroke.width === payload.value) {
        return undefined;
      }
      return { ...stroke, width: payload.value, mode: "normal" };
    }

    case "stroke-join": {
      if (stroke === null || stroke.join === payload.value) return undefined;
      return { ...stroke, join: payload.value };
    }
    case "stroke-position": {
      if (stroke === null || stroke.position === payload.value) {
        return undefined;
      }

      return {
        ...stroke,
        position: payload.value,
      };
    }
    case "stroke-mode":
      if (!stroke || stroke.mode === payload.value) {
        return undefined;
      }
      return { ...stroke, mode: payload.value };
  }
}

function buildUpdates(
  context: OperationContext,
  payload: unknown,
): SketchItem[] | null {
  const data = parsePayload(payload);
  if (!data) return null;

  const byId = new Map(context.document.items.map((i) => [i.id, i] as const));
  const targets: EditableShape[] = [];

  // Atomic: any missing / hidden / unsupported item rejects the batch.
  for (const id of data.ids) {
    const item = byId.get(id);
    if (!item || item.visible === false || !isAppearanceEditable(item)) {
      return null;
    }
    targets.push(item);
  }

  const updates: SketchItem[] = [];

  for (const item of targets) {
    if (data.target === "fill") {
      const next = nextItemWithFill(item, data.value);
      if (next !== undefined) updates.push(next);
      continue;
    }

    const stroke = nextStroke(item.stroke, data);
    if (stroke !== undefined) updates.push({ ...item, stroke });
  }

  return updates;
}

/**
 * Changes fill / stroke color / stroke width / stroke join of one or
 * more supported shapes in one atomic change. Only changed items are
 * updated; all no-op => null. Pure: no React / Zustand dependency.
 */
export const setItemAppearanceOperation: OperationDefinition = {
  id: "set-item-appearance",
  label: "Set Item Appearance",

  canExecute(context, payload) {
    const updates = buildUpdates(context, payload);
    return updates !== null && updates.length > 0;
  },

  buildChange(context, payload): SketchDocumentChange | null {
    const updates = buildUpdates(context, payload);
    if (!updates || updates.length === 0) return null;
    return { update: updates };
  },
};

/** Validation only (ignores no-op): is the batch acceptable at all? */
export function validateAppearanceTargets(
  items: readonly SketchItem[],
  ids: readonly string[],
): "ok" | "empty" | "unsupported" {
  if (ids.length === 0) return "empty";
  const byId = new Map(items.map((i) => [i.id, i] as const));
  for (const id of ids) {
    const item = byId.get(id);
    if (!item || item.visible === false || !isAppearanceEditable(item)) {
      return "unsupported";
    }
  }
  return "ok";
}
