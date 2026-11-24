import type { Point } from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";

/**
 * Converts browser client coordinates to
 * SVG document coordinates.
 *
 * Uses the SVG screen transformation matrix,
 * so CSS scaling and SVG viewBox are respected.
 *
 * Returns null if conversion is not possible.
 */
export function clientPointToDocument(
  svg: SVGSVGElement,
  clientPoint: Point,
): Point | null {
  if (!Number.isFinite(clientPoint.x) || !Number.isFinite(clientPoint.y)) {
    return null;
  }

  const ctm = svg.getScreenCTM();

  if (!ctm) {
    return null;
  }

  const matrix = {
    a: ctm.a,
    b: ctm.b,
    c: ctm.c,
    d: ctm.d,
    e: ctm.e,
    f: ctm.f,
  };

  if (!Object.values(matrix).every(Number.isFinite)) {
    return null;
  }

  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;

  if (!Number.isFinite(determinant) || determinant === 0) {
    return null;
  }

  const point = transformPoint(invertMatrix(matrix), clientPoint);

  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return null;
  }

  return point;
}

/**
 * Document units covered by one CSS pixel at the current zoom (Stage 40-B).
 *
 * Derived from the same svg screen CTM as clientPointToDocument, so it follows
 * CSS scaling and the viewBox. Used to keep pixel thresholds (4 CSS px) and
 * DesignNext screen-pixel default sizes independent of zoom.
 * A scalar is valid only for a similarity transform (uniform scale with
 * optional rotation/reflection). Returns null for anisotropy or shear.
 */
export function getDocumentUnitsPerCssPixel(
  svg: Pick<SVGSVGElement, "getScreenCTM">,
): number | null {
  const ctm = svg.getScreenCTM();

  if (!ctm) {
    return null;
  }

  const scaleX = Math.hypot(ctm.a, ctm.b);
  const scaleY = Math.hypot(ctm.c, ctm.d);
  const magnitude = Math.max(scaleX, scaleY);
  const dot = ctm.a * ctm.c + ctm.b * ctm.d;
  if (!Number.isFinite(magnitude) || magnitude <= 0 ||
      Math.abs(scaleX - scaleY) > magnitude * 1e-6 ||
      !Number.isFinite(dot) || Math.abs(dot) > scaleX * scaleY * 1e-6) {
    return null;
  }
  const scale = Math.sqrt(Math.abs(ctm.a * ctm.d - ctm.b * ctm.c));

  if (!Number.isFinite(scale) || scale <= 0) {
    return null;
  }

  return 1 / scale;
}

/** Resolve at keydown using current viewport, not a stale document point. */
export function resolvePasteTarget(svg: SVGSVGElement, pointer: Point | null): Point | null {
  const rect = svg.getBoundingClientRect();
  if (!(rect.width > 0 && rect.height > 0)) return null;
  const inside = pointer !== null && pointer.x >= rect.left && pointer.x < rect.right &&
    pointer.y >= rect.top && pointer.y < rect.bottom &&
    (typeof svg.ownerDocument.elementFromPoint !== "function" ||
      svg.contains(svg.ownerDocument.elementFromPoint(pointer.x, pointer.y)));
  const client = inside ? pointer : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  return clientPointToDocument(svg, client);
}
