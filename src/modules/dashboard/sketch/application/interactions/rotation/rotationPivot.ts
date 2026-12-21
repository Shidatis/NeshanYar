import type {
  ItemId,
  Point,
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";
import { resolveSvgLocalBounds } from "@/modules/dashboard/sketch/domain/transform/svgBounds";
/**
 * T-151 — single source of the rotation pivot (document coordinates).
 *
 * - Single item: the true geometric center after its transform, i.e. the
 *   center of its local geometry box mapped through `item.transform`
 *   (rotation-invariant; never derived from an axis-aligned bbox).
 * - Multi-selection: the center of the shared GeometryBounds when the
 *   selection (or its geometry, after Move / Resize) is established.
 * - Outline / stroke width never takes part (GeometryBounds only).
 */

declare const documentPointBrand: unique symbol;

/**
 * T-151b: a pivot in DOCUMENT coordinates. Branded so that a bbox, a Rect
 * or a screen point can never be passed where a pivot is expected (a Rect
 * is structurally a Point; the brand makes TypeScript reject it). Only
 * produced by this module or by `toDocumentPoint`.
 */
export type DocumentPoint = Point & {
  readonly [documentPointBrand]: "DocumentPoint";
};

/** Explicit conversion of a known document-space point (finite only). */
export function toDocumentPoint(point: Point): DocumentPoint | null {
  // Runtime guard too (untyped / stale callers): never throw, just reject.
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y))
    return null;
  return { x: point.x, y: point.y } as DocumentPoint;
}

function isFiniteTransform(item: SketchItem): boolean {
  const { a, b, c, d, e, f } = item.transform;
  return [a, b, c, d, e, f].every(Number.isFinite);
}

/**
 * True geometric center of one item after its transform, or null when the
 * item has no measurable geometry.
 *
 * Rectangle / ellipse / polygon / star: local box [0,w]x[0,h] (fitted
 * polygons and stars fill it exactly).
 * Text (T-151b): the measured local box WITH its real origin. Artistic text
 * can start above the first line box (ink of tall marks / ascenders:
 * local.y < 0) and extend below the last one; Paragraph = its frame
 * [0,w]x[0,h]. Same layout (layoutText) as the Renderer (SketchTextGraphic).
 */
export function getItemGeometryCenter(item: SketchItem): DocumentPoint | null {
  if (!isFiniteTransform(item)) return null;

  let local: { x: number; y: number };

  switch (item.type) {
    case "rectangle":
    case "ellipse":
    case "polygon":
    case "star":
      local = { x: item.size.width / 2, y: item.size.height / 2 };
      break;
    case "svg": {
      const bounds = resolveSvgLocalBounds(item);

      local = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };

      break;
    }
    case "text": {
      // E-42-B-Fix: one source of truth — the center of the text's
      // GeometryBounds (measured local box with its real origin, mapped by
      // the full transform). For an affine map the bbox center of the
      // transformed box IS the transformed local center.
      let bounds;
      try {
        bounds = resolveSketchGeometryBounds(item);
      } catch {
        return null;
      }
      return toDocumentPoint({
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      });
    }

    default:
      return null;
  }

  return toDocumentPoint(transformPoint(item.transform, local));
}

/**
 * Freshly computed pivot for the given selection (no caching).
 */
export function computeSelectionPivot(
  document: SketchDocument,
  selectedIds: readonly ItemId[],
): DocumentPoint | null {
  const ids = getRenderableSelectionIds(document.items, selectedIds);

  if (ids.length === 0) return null;

  if (ids.length === 1) {
    const item = document.items.find((candidate) => candidate.id === ids[0]);
    if (!item || item.visible === false) return null;
    return getItemGeometryCenter(item);
  }

  let bounds;
  try {
    bounds = getSelectionGeometryBounds(
      document,
      ids,
      resolveSketchGeometryBounds,
    );
  } catch {
    return null;
  }

  if (!bounds || bounds.width <= 0 || bounds.height <= 0) return null;

  return toDocumentPoint({
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  });
}

type PivotSnapshot = {
  selectionVersion: number;
  pivot: DocumentPoint;
};

function getSelectionKey(selectedIds: readonly ItemId[]): string {
  return JSON.stringify([...new Set(selectedIds)].sort());
}

/**
 * T-151b: item fields that never affect geometry (paint / identity only).
 * Every other field — transform, size, polygon / star parameters, text
 * content, mode, fontFamily, fontSize, letterSpacing, frame (and therefore
 * the content-derived direction / line layout) — counts as geometry, so an
 * unknown future field is treated conservatively as geometry.
 */
const APPEARANCE_ONLY_KEYS: ReadonlySet<string> = new Set([
  "fill",
  "stroke",
  "charFills",
  "name",
  "visible",
  "locked",
  "opacity",
]);

function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    a === null ||
    b === null ||
    typeof a !== "object" ||
    typeof b !== "object"
  ) {
    return false;
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

/** True when `a` → `b` changed only appearance (no geometry change). */
export function hasSameItemGeometry(a: SketchItem, b: SketchItem): boolean {
  if (a === b) return true;
  if (a.id !== b.id || a.type !== b.type) return false;

  const record = (item: SketchItem) =>
    item as unknown as Record<string, unknown>;
  const ra = record(a);
  const rb = record(b);
  const keys = new Set([...Object.keys(ra), ...Object.keys(rb)]);

  for (const key of keys) {
    if (APPEARANCE_ONLY_KEYS.has(key)) continue;
    if (!sameValue(ra[key], rb[key])) return false;
  }

  return true;
}

function sameGeometry(
  before: SketchDocument,
  after: SketchDocument,
  selectedIds: readonly ItemId[],
): boolean {
  const beforeById = new Map(before.items.map((item) => [item.id, item]));
  const afterById = new Map(after.items.map((item) => [item.id, item]));

  for (const id of selectedIds) {
    const a = beforeById.get(id);
    const b = afterById.get(id);

    if (!a || !b || !hasSameItemGeometry(a, b)) return false;
  }

  return true;
}

/**
 * Keeps the pivot of the current selection stable across rotations.
 *
 * Snapshots are keyed by document object (like selectionRotationState), so:
 * - a rotation records the same pivot on the resulting document;
 * - Move / Resize produce a document without a snapshot → recomputed;
 * - a selection change bumps the version → recomputed;
 * - Undo / Redo restore documents that keep their snapshot.
 */
export function createSelectionPivotState() {
  const snapshots = new WeakMap<SketchDocument, PivotSnapshot>();

  let activeSelectionKey: string | null = null;
  let selectionVersion = 0;

  function syncSelection(selectedIds: readonly ItemId[]): boolean {
    const nextKey = getSelectionKey(selectedIds);

    if (nextKey === activeSelectionKey) return false;

    activeSelectionKey = nextKey;
    selectionVersion++;
    return true;
  }

  function getPivot(
    document: SketchDocument,
    selectedIds: readonly ItemId[],
  ): DocumentPoint | null {
    syncSelection(selectedIds);

    // A single item's geometric center is rotation-invariant: always exact.
    if (new Set(selectedIds).size < 2 && !document.items.some(item =>
        item.id === selectedIds[0] && item.type === "group")) {
      return computeSelectionPivot(document, selectedIds);
    }

    const snapshot = snapshots.get(document);

    if (snapshot && snapshot.selectionVersion === selectionVersion) {
      return snapshot.pivot;
    }

    const pivot = computeSelectionPivot(document, selectedIds);

    if (pivot) {
      snapshots.set(document, { selectionVersion, pivot });
    }

    return pivot;
  }

  /** After a successful rotation: the result keeps the rotation pivot. */
  function recordRotation(
    after: SketchDocument,
    selectedIds: readonly ItemId[],
    pivot: DocumentPoint,
  ): void {
    const copy = toDocumentPoint(pivot);
    if (!copy) return;

    syncSelection(selectedIds);
    snapshots.set(after, { selectionVersion, pivot: copy });
  }

  /**
   * Appearance-only changes (fill, outline, char colours, …) keep the
   * pivot; any geometry change of a selected item (Move / Resize, text
   * content / font / frame, …) does not.
   */
  function preserve(
    before: SketchDocument,
    after: SketchDocument,
    selectedIds: readonly ItemId[],
  ): void {
    const snapshot = snapshots.get(before);

    if (
      !snapshot ||
      snapshot.selectionVersion !== selectionVersion ||
      snapshots.has(after) ||
      !sameGeometry(before, after, getRenderableSelectionIds(before.items, selectedIds))
    ) {
      return;
    }

    snapshots.set(after, snapshot);
  }

  return {
    syncSelection,
    getPivot,
    recordRotation,
    preserve,
  };
}

export type SelectionPivotState = ReturnType<typeof createSelectionPivotState>;
