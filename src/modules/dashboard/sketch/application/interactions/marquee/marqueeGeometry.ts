import type { Point, Rect } from "@/modules/dashboard/sketch/domain/documents";

export function getMarqueeRect(start: Point, end: Point): Rect | null {
  if (![start.x, start.y, end.x, end.y].every(Number.isFinite)) {
    return null;
  }

  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);

  if (width === 0 || height === 0) {
    return null;
  }

  return {
    x,
    y,
    width,
    height,
  };
}

export function isRectFullyInside(container: Rect, target: Rect): boolean {
  if (
    ![
      container.x,
      container.y,
      container.width,
      container.height,
      target.x,
      target.y,
      target.width,
      target.height,
    ].every(Number.isFinite)
  ) {
    return false;
  }

  if (
    container.width <= 0 ||
    container.height <= 0 ||
    target.width < 0 ||
    target.height < 0
  ) {
    return false;
  }

  return (
    target.x >= container.x &&
    target.y >= container.y &&
    target.x + target.width <= container.x + container.width &&
    target.y + target.height <= container.y + container.height
  );
}

export function isRectIntersecting(first: Rect, second: Rect): boolean {
  if (
    ![
      first.x,
      first.y,
      first.width,
      first.height,
      second.x,
      second.y,
      second.width,
      second.height,
    ].every(Number.isFinite)
  ) {
    return false;
  }

  if (
    first.width <= 0 ||
    first.height <= 0 ||
    second.width <= 0 ||
    second.height <= 0
  ) {
    return false;
  }

  return (
    first.x <= second.x + second.width &&
    first.x + first.width >= second.x &&
    first.y <= second.y + second.height &&
    first.y + first.height >= second.y
  );
}
