import type { Point } from "@/modules/dashboard/sketch/domain/documents";

export interface ViewportState {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export const MIN_ZOOM = 0.01;
export const MAX_ZOOM = 30;
export const ZOOM_FACTOR = 1.2;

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

export interface ViewportSize {
  width: number;
  height: number;
}

/**
 * Preserve the document point at the viewport center
 * when the visible canvas size changes.
 */
export function resizeViewportKeepingCenter(
  viewport: ViewportState,
  previousSize: ViewportSize,
  nextSize: ViewportSize,
): ViewportState {
  for (const size of [previousSize, nextSize]) {
    if (
      !Number.isFinite(size.width) ||
      !Number.isFinite(size.height) ||
      size.width <= 0 ||
      size.height <= 0
    ) {
      throw new Error("Invalid viewport size");
    }
  }

  const dx = (nextSize.width - previousSize.width) / 2;
  const dy = (nextSize.height - previousSize.height) / 2;

  return panViewport(viewport, dx, dy);
}

/**
 * Calculate the initial viewport so the entire drawing
 * page is visible and centered inside the Canvas.
 *
 * Based on DesignNext's initial page-fit behavior.
 *
 * Does not modify the document or page geometry.
 */
export function fitPageToViewport(
  page: ViewportSize,
  canvas: ViewportSize,
): ViewportState {
  const sizes = [page, canvas];

  for (const size of sizes) {
    if (
      !Number.isFinite(size.width) ||
      !Number.isFinite(size.height) ||
      size.width <= 0 ||
      size.height <= 0
    ) {
      throw new Error("Invalid page or canvas size");
    }
  }

  // Total reserved space around the page.
  const padding = 72;

  const availableWidth = Math.max(1, canvas.width - padding);

  const availableHeight = Math.max(1, canvas.height - padding);

  // Never enlarge a page beyond 100% before
  // applying the visual breathing-room factor.
  const fitZoom = Math.min(
    1,
    availableWidth / page.width,
    availableHeight / page.height,
  );

  // Match the comfortable initial framing of DesignNext.
  const requestedZoom = fitZoom * 0.88;

  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, requestedZoom));

  return {
    zoom,
    offsetX: (canvas.width - page.width * zoom) / 2,
    offsetY: (canvas.height - page.height * zoom) / 2,
  };
}
