import { describe, expect, it } from "vitest";
import { createTouchNavigation } from "./touchNavigation";
import { MAX_ZOOM, MIN_ZOOM } from "../../../application/viewport/viewport";

const viewport = { zoom: 2, offsetX: 20, offsetY: 40 };
function begin() {
  const nav = createTouchNavigation();
  expect(nav.down(1, { x: 100, y: 100 })).toBe(false);
  expect(nav.down(2, { x: 200, y: 100 })).toBe(true);
  nav.begin(viewport);
  return nav;
}
describe("two-finger canvas navigation", () => {
  it("leaves single-finger editing alone", () => {
    const nav = createTouchNavigation();
    nav.down(1, { x: 100, y: 100 });
    expect(nav.move(1, { x: 110, y: 120 })).toBeNull();
    expect(nav.isActive()).toBe(false);
  });
  it("zooms around the document point between the fingers", () => {
    const nav = begin();
    nav.move(1, { x: 50, y: 100 });
    const result = nav.move(2, { x: 250, y: 100 })!;
    expect(result.zoom).toBe(4);
    expect(result.offsetX + 65 * result.zoom).toBe(150);
    expect(result.offsetY + 30 * result.zoom).toBe(100);
  });
  it("pans with two fingers without changing zoom", () => {
    const nav = begin();
    nav.move(1, { x: 130, y: 120 });
    expect(nav.move(2, { x: 230, y: 120 })).toEqual({
      zoom: 2,
      offsetX: 50,
      offsetY: 60,
    });
  });
  it("clamps the zoom while preserving the midpoint anchor", () => {
    const nav = begin();
    expect(nav.move(2, { x: 100000, y: 100 })?.zoom).toBe(MAX_ZOOM);
    expect(nav.move(2, { x: 100, y: 100 })?.zoom).toBe(MIN_ZOOM);
  });
  it("does not resume object dragging after a finger lifts", () => {
    const nav = begin();
    nav.up(2);
    expect(nav.isActive()).toBe(true);
    expect(nav.move(1, { x: 500, y: 500 })).toBeNull();
    expect(nav.down(3, { x: 600, y: 600 })).toBe(false);
    nav.up(1);
    expect(nav.isActive()).toBe(true);
    nav.up(3);
    expect(nav.isActive()).toBe(false);
    expect(nav.down(4, { x: 0, y: 0 })).toBe(false);
  });
  it("ignores a third finger without interrupting the original pair", () => {
    const nav = begin();
    expect(nav.down(3, { x: 900, y: 900 })).toBe(false);
    expect(nav.move(3, { x: 999, y: 999 })).toBeNull();
    nav.up(3);
    expect(nav.move(2, { x: 300, y: 100 })?.zoom).toBe(4);
  });
  it("clears touch tracking on cancellation or tool changes", () => {
    const nav = begin();
    nav.reset();
    expect(nav.ids()).toEqual([]);
    expect(nav.isActive()).toBe(false);
    expect(nav.move(1, { x: 500, y: 500 })).toBeNull();
    expect(nav.down(4, { x: 0, y: 0 })).toBe(false);
  });
});
