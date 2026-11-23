import type {
  Point,
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { RotationResult } from "./rotationGeometry";
import { getItemEditorRotation, normalizeEditorAngle } from "./rotationAngle";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";

type ItemTransform = SketchItem["transform"];

/**
 * Applies a world-space rotation to an existing
 * affine transform.
 *
 * Result = RotationAroundPivot * OriginalTransform
 *
 * This preserves existing scale, rotation,
 * shear and translation.
 */
export function rotateTransformAroundPoint(
  transform: ItemTransform,
  center: Point,
  angleDegrees: number,
): ItemTransform {
  const radians = (angleDegrees * Math.PI) / 180;

  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const { a, b, c, d, e, f } = transform;

  const relativeX = e - center.x;
  const relativeY = f - center.y;

  return {
    a: cos * a - sin * b,
    b: sin * a + cos * b,

    c: cos * c - sin * d,
    d: sin * c + cos * d,

    e: center.x + cos * relativeX - sin * relativeY,

    f: center.y + sin * relativeX + cos * relativeY,
  };
}

/**
 * Produces a temporary rotated document.
 *
 * - Uses one shared rotation pivot
 * - Rotates selected visible items only
 * - Does not mutate the original document
 * - Does not modify DocumentStore or history
 */
export function previewRotateSelection(
  document: SketchDocument,
  selectedIds: readonly string[],
  rotation: RotationResult | null,
): SketchDocument {
  if (
    !rotation ||
    selectedIds.length === 0 ||
    ![rotation.center.x, rotation.center.y, rotation.angleDegrees].every(
      Number.isFinite,
    ) ||
    rotation.angleDegrees === 0
  ) {
    return document;
  }

  const ids = new Set(getRenderableSelectionIds(document.items, selectedIds));
  let changed = false;

  const items = document.items.map((item) => {
    if (!ids.has(item.id) || item.visible === false) {
      return item;
    }

    const transformValues = [
      item.transform.a,
      item.transform.b,
      item.transform.c,
      item.transform.d,
      item.transform.e,
      item.transform.f,
    ];

    if (!transformValues.every(Number.isFinite)) {
      return item;
    }

    changed = true;

    return {
      ...item,
      rotationDegrees: normalizeEditorAngle(
        getItemEditorRotation(item) - rotation.angleDegrees,
      ),
      transform: rotateTransformAroundPoint(
        item.transform,
        rotation.center,
        rotation.angleDegrees,
      ),
    };
  });

  if (!changed) {
    return document;
  }

  return {
    ...document,
    items,
  };
}
