import type { Point } from "../../../domain/documents";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  type ViewportState,
} from "../../../application/viewport/viewport";

const midpoint = (a: Point, b: Point): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Two fingers navigate; after either lifts, suppress editing until all lift. */
export function createTouchNavigation() {
  const points = new Map<number, Point>();
  let consumed = false;
  let pinch: {
    ids: number[];
    distance: number;
    anchor: Point;
    viewport: ViewportState;
  } | null = null;
  return {
    isActive: () => consumed,
    ids: () => [...points.keys()],
    down(id: number, point: Point) {
      points.set(id, point);
      if (points.size !== 2 || consumed) return false;
      consumed = true;
      return true;
    },
    begin(viewport: ViewportState) {
      const [a, b] = [...points.values()];
      if (!a || !b) return;
      const center = midpoint(a, b);
      pinch = {
        ids: [...points.keys()].slice(0, 2),
        distance: Math.max(distance(a, b), 1),
        anchor: {
          x: (center.x - viewport.offsetX) / viewport.zoom,
          y: (center.y - viewport.offsetY) / viewport.zoom,
        },
        viewport: { ...viewport },
      };
    },
    move(id: number, point: Point): ViewportState | null {
      if (!points.has(id)) return null;
      points.set(id, point);
      if (!pinch || !pinch.ids.includes(id)) return null;
      const a = points.get(pinch.ids[0]);
      const b = points.get(pinch.ids[1]);
      if (!a || !b) return null;
      const zoom = Math.min(
        MAX_ZOOM,
        Math.max(
          MIN_ZOOM,
          (pinch.viewport.zoom * distance(a, b)) / pinch.distance,
        ),
      );
      const center = midpoint(a, b);
      return {
        zoom,
        offsetX: center.x - pinch.anchor.x * zoom,
        offsetY: center.y - pinch.anchor.y * zoom,
      };
    },
    up(id: number) {
      points.delete(id);
      if (pinch?.ids.includes(id)) pinch = null;
      if (points.size === 0) consumed = false;
    },
    reset() {
      points.clear();
      consumed = false;
      pinch = null;
    },
  };
}
