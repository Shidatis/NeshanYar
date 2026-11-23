import { describe, expect, it, vi } from "vitest";
import { createGestureOwnership } from "./gestureOwnership";
import { routeCanvasPointerDown, type CanvasPointerDownInput } from "./gestureStartRouter";

function setup(over: Partial<CanvasPointerDownInput> = {}) {
  const ownership = over.ownership ?? createGestureOwnership();
  const input: CanvasPointerDownInput = {
    ownership,
    pointerId: 1,
    activeToolId: "select",
    isShapeDrawTool: false,
    shiftKey: false,
    startDraw: vi.fn(() => true),
    startMarquee: vi.fn(() => false),
    startMove: vi.fn(() => false),
    selectClick: vi.fn(),
    cancel: vi.fn(),
    ...over,
  };
  return { ownership, input };
}

describe("routeCanvasPointerDown", () => {
  it("1. rectangle tool starts draw only", () => {
    const { ownership, input } = setup({ activeToolId: "rectangle", isShapeDrawTool: true });
    expect(routeCanvasPointerDown(input)).toEqual({ type: "started", kind: "draw", pointerId: 1 });
    expect(ownership.getActive()).toEqual({ kind: "draw", pointerId: 1 });
    expect(input.startMarquee).not.toHaveBeenCalled();
    expect(input.startMove).not.toHaveBeenCalled();
    expect(input.selectClick).not.toHaveBeenCalled();
  });

  it("1b. circle/ellipse/star shape-draw tools start draw only", () => {
    for (const tool of ["circle", "ellipse", "triangle", "pentagon", "star"] as const) {
      const { ownership, input } = setup({ activeToolId: tool, isShapeDrawTool: true });
      expect(routeCanvasPointerDown(input)).toEqual({ type: "started", kind: "draw", pointerId: 1 });
      expect(ownership.getActive()?.kind).toBe("draw");
      expect(input.startMarquee).not.toHaveBeenCalled();
      ownership.release("draw", 1);
    }
  });

  it("1c. hand and text do not start draw", () => {
    for (const tool of ["hand", "text", "ruler"] as const) {
      const { ownership, input } = setup({ activeToolId: tool, isShapeDrawTool: false });
      expect(routeCanvasPointerDown(input)).toEqual({ type: "ignored", reason: "tool" });
      expect(input.startDraw).not.toHaveBeenCalled();
      expect(ownership.getActive()).toBeNull();
    }
  });

  it("2. rectangle draw returning false leaves ownership empty and no click", () => {
    const { ownership, input } = setup({ activeToolId: "rectangle", isShapeDrawTool: true, startDraw: vi.fn(() => false) });
    expect(routeCanvasPointerDown(input)).toEqual({ type: "ignored", reason: "not-started" });
    expect(ownership.getActive()).toBeNull();
    expect(input.selectClick).not.toHaveBeenCalled();
  });

  it("3. select tool tries marquee first", () => {
    const { ownership, input } = setup({ startMarquee: vi.fn(() => true), startMove: vi.fn(() => true) });
    expect(routeCanvasPointerDown(input)).toMatchObject({ type: "started", kind: "marquee" });
    expect(input.startMove).not.toHaveBeenCalled();
    expect(ownership.getActive()?.kind).toBe("marquee");
  });

  it("4. marquee false then move true starts move", () => {
    const { ownership, input } = setup({ startMove: vi.fn(() => true) });
    expect(routeCanvasPointerDown(input)).toMatchObject({ type: "started", kind: "move" });
    expect(input.startMarquee).toHaveBeenCalledTimes(1);
    expect(ownership.getActive()?.kind).toBe("move");
    expect(input.selectClick).not.toHaveBeenCalled();
  });

  it("5. shift skips move and goes to selection click", () => {
    const { ownership, input } = setup({ shiftKey: true, startMove: vi.fn(() => true) });
    expect(routeCanvasPointerDown(input)).toEqual({ type: "selection", pointerId: 1 });
    expect(input.startMove).not.toHaveBeenCalled();
    expect(input.selectClick).toHaveBeenCalledTimes(1);
    expect(ownership.getActive()).toBeNull();
  });

  it("6. marquee and move false → selection click", () => {
    const { input } = setup();
    expect(routeCanvasPointerDown(input).type).toBe("selection");
    expect(input.selectClick).toHaveBeenCalledTimes(1);
  });

  it("7. other tools start nothing", () => {
    for (const tool of ["text", "ellipse", undefined]) {
      const { ownership, input } = setup({ activeToolId: tool });
      expect(routeCanvasPointerDown(input)).toEqual({ type: "ignored", reason: "tool" });
      expect(input.startDraw).not.toHaveBeenCalled();
      expect(input.startMarquee).not.toHaveBeenCalled();
      expect(input.selectClick).not.toHaveBeenCalled();
      expect(ownership.getActive()).toBeNull();
    }
  });

  it("8. active gesture blocks every start and the selection click", () => {
    const ownership = createGestureOwnership();
    ownership.begin("resize", 9, () => true);
    const { input } = setup({ ownership, pointerId: 2 });
    expect(routeCanvasPointerDown(input)).toEqual({ type: "ignored", reason: "busy" });
    expect(input.startMarquee).not.toHaveBeenCalled();
    expect(input.selectClick).not.toHaveBeenCalled();
    expect(ownership.getActive()).toEqual({ kind: "resize", pointerId: 9 });
  });

  it("9. same pointer re-down while active is also blocked", () => {
    const ownership = createGestureOwnership();
    ownership.begin("move", 1, () => true);
    const { input } = setup({ ownership, startMarquee: vi.fn(() => true) });
    expect(routeCanvasPointerDown(input).type).toBe("ignored");
    expect(input.startMarquee).not.toHaveBeenCalled();
  });

  it("10. invalid pointer ids are ignored without calling anything", () => {
    for (const pointerId of [-1, 1.5, Number.NaN]) {
      const { input } = setup({ pointerId });
      expect(routeCanvasPointerDown(input)).toEqual({ type: "ignored", reason: "invalid-pointer" });
      expect(input.startMarquee).not.toHaveBeenCalled();
      expect(input.selectClick).not.toHaveBeenCalled();
    }
  });

  it("11. truthy non-boolean start result is not ownership", () => {
    const { ownership, input } = setup({
      startMarquee: vi.fn(() => 1 as unknown as boolean),
    });
    expect(routeCanvasPointerDown(input).type).toBe("selection");
    expect(ownership.getActive()).toBeNull();
  });

  it("12. throwing start cancels that controller, empties ownership, rethrows", () => {
    const err = new Error("boom");
    const { ownership, input } = setup({ startMarquee: vi.fn(() => { throw err; }) });
    expect(() => routeCanvasPointerDown(input)).toThrow(err);
    expect(input.cancel).toHaveBeenCalledWith("marquee", 1);
    expect(ownership.getActive()).toBeNull();
    expect(ownership.begin("move", 2, () => true)).toBe(true); // reservation cleared
    expect(input.selectClick).not.toHaveBeenCalled();
  });

  it("13. start callback receives no re-entrant ownership", () => {
    const ownership = createGestureOwnership();
    let inner: boolean | undefined;
    const { input } = setup({
      ownership,
      startMarquee: vi.fn(() => {
        inner = ownership.begin("move", 2, () => true);
        return true;
      }),
    });
    routeCanvasPointerDown(input);
    expect(inner).toBe(false);
    expect(ownership.getActive()).toEqual({ kind: "marquee", pointerId: 1 });
  });

  it("14. after release a new gesture can start", () => {
    const { ownership, input } = setup({ startMove: vi.fn(() => true) });
    routeCanvasPointerDown(input);
    ownership.release("move", 1);
    expect(routeCanvasPointerDown({ ...input, pointerId: 3 })).toMatchObject({ kind: "move", pointerId: 3 });
  });

  it("15. returned result is a plain discriminated union", () => {
    const { input } = setup({ startMove: vi.fn(() => true) });
    const r = routeCanvasPointerDown(input);
    if (r.type === "started") expect(r.kind).toBe("move");
    else throw new Error("expected started");
  });
});
