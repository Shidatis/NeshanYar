import { describe, expect, it } from "vitest";

import {
  getNextSelectionTransformMode,
  type TransformModeClick,
} from "./selectionTransformMode";

const base: TransformModeClick = {
  currentMode: "resize",
  selectedIdsBeforePointerDown: ["rect-a"],
  clickedId: "rect-a",
  shiftKey: false,
  didDrag: false,
};

describe("Selection Transform Mode", () => {
  it("switches to rotate on second click", () => {
    expect(getNextSelectionTransformMode(base)).toBe("rotate");
  });

  it("switches back to resize", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
      }),
    ).toBe("resize");
  });

  it("keeps resize on first selection", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        selectedIdsBeforePointerDown: [],
      }),
    ).toBe("resize");
  });

  it("resets mode when selecting another item", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        clickedId: "rect-b",
      }),
    ).toBe("resize");
  });

  it("resets mode on Shift click", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        shiftKey: true,
      }),
    ).toBe("resize");
  });

  it("resets mode after empty click", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        clickedId: null,
      }),
    ).toBe("resize");
  });

  it("preserves rotate while dragging selected items", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        didDrag: true,
      }),
    ).toBe("rotate");
  });

  it("resets to resize when dragging a new item", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        clickedId: "rect-b",
        didDrag: true,
      }),
    ).toBe("resize");
  });

  it("switches multi-selection to rotate", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        selectedIdsBeforePointerDown: ["rect-a", "rect-b"],
        clickedId: "rect-a",
      }),
    ).toBe("rotate");
  });

  it("switches multi-selection back to resize", () => {
    expect(
      getNextSelectionTransformMode({
        ...base,
        currentMode: "rotate",
        selectedIdsBeforePointerDown: ["rect-a", "rect-b"],
        clickedId: "rect-b",
      }),
    ).toBe("resize");
  });
});
