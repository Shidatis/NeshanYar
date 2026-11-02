import type { Point } from "@/modules/dashboard/sketch/domain/documents";

export interface ViewportState {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export const MIN_ZOOM = 0.05;
export const MAX_ZOOM = 32;

export const INITIAL_VIEWPORT: Readonly<ViewportState> = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
};

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid ${name}`);
  }
}

function assertPoint(point: Point): void {
  assertFinite(point.x, "point.x");
  assertFinite(point.y, "point.y");
}

function assertViewport(viewport: ViewportState): void {
  assertFinite(viewport.zoom, "zoom");
  assertFinite(viewport.offsetX, "offsetX");
  assertFinite(viewport.offsetY, "offsetY");

  if (viewport.zoom <= 0) {
    throw new Error("Invalid zoom");
  }
}

export function createViewportState(): ViewportState {
  return { ...INITIAL_VIEWPORT };
}

/**
 * تبدیل مختصات سند به مختصات صفحه.
 *
 * Screen coordinates are relative
 * to the Canvas viewport element.
 */
export function documentToScreen(viewport: ViewportState, point: Point): Point {
  assertViewport(viewport);
  assertPoint(point);

  return {
    x: point.x * viewport.zoom + viewport.offsetX,
    y: point.y * viewport.zoom + viewport.offsetY,
  };
}

/**
 * تبدیل مختصات صفحه به سند.
 */
export function screenToDocument(viewport: ViewportState, point: Point): Point {
  assertViewport(viewport);
  assertPoint(point);

  return {
    x: (point.x - viewport.offsetX) / viewport.zoom,
    y: (point.y - viewport.offsetY) / viewport.zoom,
  };
}

/**
 * جابه‌جایی نمای Canvas.
 *
 * dx و dy برحسب CSS Pixel هستند.
 */
export function panViewport(
  viewport: ViewportState,
  dx: number,
  dy: number,
): ViewportState {
  assertViewport(viewport);
  assertFinite(dx, "dx");
  assertFinite(dy, "dy");

  if (dx === 0 && dy === 0) {
    return viewport;
  }

  const next: ViewportState = {
    ...viewport,
    offsetX: viewport.offsetX + dx,
    offsetY: viewport.offsetY + dy,
  };

  assertViewport(next);
  return next;
}

/**
 * تغییر Zoom حول یک نقطه مشخص
 * در مختصات Screen.
 *
 * نقطه زیر نشانگر ماوس هنگام Zoom
 * در همان مکان روی صفحه باقی می‌ماند.
 */
export function zoomViewportAt(
  viewport: ViewportState,
  requestedZoom: number,
  anchor: Point,
): ViewportState {
  assertViewport(viewport);
  assertFinite(requestedZoom, "requestedZoom");
  assertPoint(anchor);

  if (requestedZoom <= 0) {
    throw new Error("Invalid requestedZoom");
  }

  const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, requestedZoom));

  if (nextZoom === viewport.zoom) {
    return viewport;
  }

  const anchorInDocument = screenToDocument(viewport, anchor);

  const next: ViewportState = {
    zoom: nextZoom,

    offsetX: anchor.x - anchorInDocument.x * nextZoom,

    offsetY: anchor.y - anchorInDocument.y * nextZoom,
  };

  assertViewport(next);
  return next;
}

/**
 * تغییر Zoom به‌صورت نسبی.
 *
 * factor > 1 : Zoom In
 * 0 < factor < 1 : Zoom Out
 */
export function scaleViewportAt(
  viewport: ViewportState,
  factor: number,
  anchor: Point,
): ViewportState {
  assertViewport(viewport);
  assertFinite(factor, "factor");

  if (factor <= 0) {
    throw new Error("Invalid zoom factor");
  }

  return zoomViewportAt(viewport, viewport.zoom * factor, anchor);
}
