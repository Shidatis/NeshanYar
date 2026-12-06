import { describe, expect, it, vi } from "vitest";
import {
  Children,
  isValidElement,
  type ReactNode,
  type ReactElement,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SelectionBoundsOverlay from "./SelectionBoundsOverlay";

function find(
  node: ReactNode,
  attribute: string,
): ReactElement<Record<string, any>>[] {
  const result: ReactElement<Record<string, any>>[] = [];
  Children.forEach(node, (child) => {
    if (!isValidElement<Record<string, any>>(child)) return;
    const element = child as ReactElement<Record<string, any>>;
    if (element.props[attribute]) result.push(element);
    result.push(...find(element.props.children, attribute));
  });
  return result;
}
const bounds = { x: 0, y: 0, width: 200, height: 160 };
const touch = (isPrimary = true) => ({
  pointerType: "touch",
  isPrimary,
  button: 0,
  stopPropagation: vi.fn(),
});

describe("touch selection handles", () => {
  it.each([0.5, 1, 2, 4])(
    "keeps touch targets at 44 screen pixels at zoom %s",
    (screenScale) => {
      const tree = SelectionBoundsOverlay({ bounds, screenScale });
      const targets = find(tree, "data-touch-resize-handle");
      expect(targets).toHaveLength(8);
      expect(targets[0].props.width * screenScale).toBe(
        Math.min(44, 80 * screenScale),
      );
      const html = renderToStaticMarkup(tree);
      expect(html).toContain('data-resize-handle="top-left"');
    },
  );
  it("caps touch targets to avoid covering adjacent handles on small shapes", () => {
    const tree = SelectionBoundsOverlay({
      bounds: { ...bounds, width: 40, height: 20 },
    });
    expect(find(tree, "data-touch-resize-handle")[0].props.width).toBe(10);
  });
  it("starts resize with the primary finger and ignores a second finger", () => {
    const start = vi.fn();
    const tree = SelectionBoundsOverlay({ bounds, onHandlePointerDown: start });
    const target = find(tree, "data-touch-resize-handle")[0];
    const first = touch();
    target.props.onPointerDown(first);
    target.props.onPointerDown(touch(false));
    expect(start).toHaveBeenCalledExactlyOnceWith("top-left", first);
    expect(first.stopPropagation).toHaveBeenCalledOnce();
  });
  it.each(["resize", "rotate"] as const)(
    "rejects secondary touches on the visible %s handles",
    (mode) => {
      const start = vi.fn();
      const tree = SelectionBoundsOverlay({
        bounds,
        mode,
        onHandlePointerDown: start,
        onRotationHandlePointerDown: start,
      });
      const target = find(
        tree,
        mode === "resize" ? "data-resize-handle" : "data-rotation-hit-target",
      )[0];
      target.props.onPointerDown(touch(false));
      expect(start).not.toHaveBeenCalled();
      target.props.onPointerDown(touch());
      expect(start).toHaveBeenCalledOnce();
    },
  );
});
