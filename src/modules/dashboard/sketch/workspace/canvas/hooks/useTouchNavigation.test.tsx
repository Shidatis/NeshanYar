import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { PointerEvent } from "react";
import { useTouchNavigation } from "./useTouchNavigation";

afterEach(() => vi.unstubAllGlobals());

function setup() {
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++frameId, callback);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  const nextFrame = () => {
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback(0));
  };
  const capture = new Set<number>();
  const svg = {
    getBoundingClientRect: () => ({ left: 50, top: 100 }),
    setPointerCapture: (id: number) => capture.add(id),
    hasPointerCapture: (id: number) => capture.has(id),
    releasePointerCapture: (id: number) => capture.delete(id),
  };
  const setViewport = vi.fn();
  const cancelEditing = vi.fn(() => capture.delete(1));
  let navigation!: ReturnType<typeof useTouchNavigation>;
  function Probe() {
    navigation = useTouchNavigation({
      viewport: { zoom: 1, offsetX: 0, offsetY: 0 },
      setViewport,
      cancelEditing,
      activeToolId: "select",
    });
    return null;
  }
  renderToStaticMarkup(<Probe />);
  const event = (id: number, x: number, pointerType = "touch") =>
    ({
      pointerId: id,
      clientX: x + 50,
      clientY: 200,
      pointerType,
      currentTarget: svg,
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    }) as unknown as PointerEvent<SVGSVGElement>;
  return {
    navigation,
    event,
    capture,
    setViewport,
    cancelEditing,
    nextFrame,
    frames,
  };
}

describe("touch navigation event routing", () => {
  it("cancels the first edit and recaptures both fingers before navigating", () => {
    const {
      navigation,
      event,
      capture,
      cancelEditing,
      setViewport,
      nextFrame,
    } = setup();
    const first = event(1, 100);
    navigation.handlers.onPointerDownCapture(first);
    expect(first.stopPropagation).not.toHaveBeenCalled();
    const second = event(2, 200);
    navigation.handlers.onPointerDownCapture(second);
    expect(second.stopPropagation).toHaveBeenCalledOnce();
    expect(cancelEditing).toHaveBeenCalledOnce();
    expect([...capture]).toEqual([1, 2]);
    navigation.handlers.onPointerMoveCapture(event(2, 300));
    expect(setViewport).not.toHaveBeenCalled();
    nextFrame();
    expect(setViewport).toHaveBeenCalledWith({
      zoom: 2,
      offsetX: -100,
      offsetY: -100,
    });
  });
  it("consumes the remaining finger until the final pointerup", () => {
    const { navigation, event } = setup();
    navigation.handlers.onPointerDownCapture(event(1, 100));
    navigation.handlers.onPointerDownCapture(event(2, 200));
    navigation.handlers.onPointerUpCapture(event(2, 200));
    const move = event(1, 120);
    navigation.handlers.onPointerMoveCapture(move);
    expect(move.stopPropagation).toHaveBeenCalledOnce();
    const up = event(1, 120);
    navigation.handlers.onPointerUpCapture(up);
    expect(up.stopPropagation).toHaveBeenCalledOnce();
    expect(navigation.isActive()).toBe(false);
  });
  it("ignores stale lost capture after recapturing for pinch", () => {
    const { navigation, event } = setup();
    navigation.handlers.onPointerDownCapture(event(1, 100));
    navigation.handlers.onPointerDownCapture(event(2, 200));
    navigation.handlers.onLostPointerCaptureCapture(event(1, 100));
    expect(navigation.isActive()).toBe(true);
  });
  it("leaves mouse events untouched", () => {
    const { navigation, event, capture, cancelEditing } = setup();
    const mouse = event(1, 100, "mouse");
    navigation.handlers.onPointerDownCapture(mouse);
    expect(capture.size).toBe(0);
    expect(cancelEditing).not.toHaveBeenCalled();
    expect(mouse.preventDefault).not.toHaveBeenCalled();
  });
});

describe("touch viewport frame budget", () => {
  it("publishes only the last position in a burst of 100 pointer moves", () => {
    const { navigation, event, setViewport, nextFrame, frames } = setup();
    navigation.handlers.onPointerDownCapture(event(1, 100));
    navigation.handlers.onPointerDownCapture(event(2, 200));
    for (let x = 201; x <= 300; x++)
      navigation.handlers.onPointerMoveCapture(event(2, x));
    expect(frames.size).toBe(1);
    expect(setViewport).not.toHaveBeenCalled();
    nextFrame();
    expect(setViewport).toHaveBeenCalledExactlyOnceWith({
      zoom: 2,
      offsetX: -100,
      offsetY: -100,
    });
  });
  it("flushes the last position when a finger lifts before the frame runs", () => {
    const { navigation, event, setViewport, nextFrame } = setup();
    navigation.handlers.onPointerDownCapture(event(1, 100));
    navigation.handlers.onPointerDownCapture(event(2, 200));
    navigation.handlers.onPointerMoveCapture(event(2, 300));
    navigation.handlers.onPointerUpCapture(event(2, 300));
    expect(setViewport).toHaveBeenCalledOnce();
    nextFrame();
    expect(setViewport).toHaveBeenCalledOnce();
  });
  it("drops queued updates on reset so an old frame cannot move the canvas later", () => {
    const { navigation, event, setViewport, nextFrame } = setup();
    navigation.handlers.onPointerDownCapture(event(1, 100));
    navigation.handlers.onPointerDownCapture(event(2, 200));
    navigation.handlers.onPointerMoveCapture(event(2, 300));
    navigation.reset();
    nextFrame();
    expect(setViewport).not.toHaveBeenCalled();
  });
});
