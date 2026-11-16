import type { Point } from "@/modules/dashboard/sketch/domain/documents";
import {
  createViewportState,
  documentToScreen,
  panViewport,
  zoomViewportAt,
  MIN_ZOOM,
  MAX_ZOOM,
  scaleViewportAt,
  type ViewportState,
} from "./viewport";

export function createViewportStore() {
  let state: Readonly<ViewportState> = Object.freeze(createViewportState());
  const listeners = new Set<() => void>();
  let disposed = false;
  const setViewport = (next: ViewportState) => {
    if (disposed) return;
    documentToScreen(next, { x: 0, y: 0 });
    const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next.zoom));
    if (
      zoom === state.zoom &&
      next.offsetX === state.offsetX &&
      next.offsetY === state.offsetY
    )
      return;
    state = Object.freeze({
      zoom,
      offsetX: next.offsetX,
      offsetY: next.offsetY,
    });
    listeners.forEach((listener) => listener());
  };
  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      if (!disposed) listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setViewport,
    zoomAt: (zoom: number, anchor: Point) =>
      setViewport(zoomViewportAt(state, zoom, anchor)),
    scaleAt: (factor: number, anchor: Point) =>
      setViewport(scaleViewportAt(state, factor, anchor)),
    pan: (dx: number, dy: number) => setViewport(panViewport(state, dx, dy)),
    reset: () => setViewport(createViewportState()),
    dispose: () => {
      disposed = true;
      listeners.clear();
    },
  };
}
