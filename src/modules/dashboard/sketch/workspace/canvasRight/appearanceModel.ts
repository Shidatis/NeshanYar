import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { StrokeJoin } from "@/modules/dashboard/sketch/domain/documents/appearance";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  normalizeHexColor,
  isValidHexColor,
  validateAppearanceTargets,
} from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";

// Same module-level registry pattern as Settings and Layers.
const registry = createSketchOperationRegistry();

export type AppearanceTarget =
  | { target: "fill"; value: string | null }
  | { target: "stroke-color"; value: string | null }
  | { target: "stroke-width"; value: number }
  | { target: "stroke-join"; value: StrokeJoin };

export type AppearanceResult = "applied" | "noop" | "empty" | "unsupported";

/**
 * Applies one appearance change to the given ids through the
 * registered "set-item-appearance" operation (one history entry).
 * Unsupported / hidden / missing members reject the whole batch.
 * Selection is never changed.
 */
export function applyAppearance(
  session: SketchSession,
  ids: readonly string[],
  change: AppearanceTarget,
): AppearanceResult {
  const document = session.documentStore.getState().getDocument();

  const validity = validateAppearanceTargets(document.items, ids);
  if (validity !== "ok") return validity;

  const result = registry.buildChange(
    "set-item-appearance",
    { document, selectedIds: session.editorStore.getState().selectedIds },
    { ids: [...ids], ...change },
  );

  if (!result) return "noop";

  session.documentStore.getState().applyChange(result);
  return "applied";
}

function colorKey(value: string | null): string | null {
  if (value === null) return null;
  return isValidHexColor(value) ? normalizeHexColor(value) : value;
}

/**
 * Shared color of the selected items for the palette marker.
 * - undefined: nothing selected / not applicable
 * - "mixed": selected items differ
 * - null: all have no color
 * - string: the common color (as stored on the first item)
 */
export function getSharedColor(
  items: readonly SketchItem[],
  ids: readonly string[],
  read: (item: SketchItem) => string | null | undefined,
): string | null | "mixed" | undefined {
  if (ids.length === 0) return undefined;
  const byId = new Map(items.map((item) => [item.id, item] as const));

  let first: string | null | undefined;
  let firstKey: string | null | undefined;

  for (const [index, id] of ids.entries()) {
    const item = byId.get(id);
    if (!item) return undefined;
    const value = read(item);
    if (value === undefined) return undefined;
    if (index === 0) {
      first = value;
      firstKey = colorKey(value);
    } else if (colorKey(value) !== firstKey) {
      return "mixed";
    }
  }

  return first;
}

export const readFill = (item: SketchItem) =>
  "fill" in item ? item.fill : undefined;

export const readStrokeColor = (item: SketchItem) =>
  "stroke" in item ? (item.stroke?.color ?? null) : undefined;
