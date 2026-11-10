import { describe, expect, it } from "vitest";

import { getHistoryToolbarState } from "./historyToolbarStates";

describe("History Toolbar State", () => {
  it("disables both actions for empty history", () => {
    expect(
      getHistoryToolbarState({
        past: [],
        future: [],
      }),
    ).toEqual({
      canUndo: false,
      canRedo: false,
    });
  });

  it("enables Undo after a change", () => {
    expect(
      getHistoryToolbarState({
        past: [{}],
        future: [],
      }),
    ).toEqual({
      canUndo: true,
      canRedo: false,
    });
  });

  it("enables Redo after Undo", () => {
    expect(
      getHistoryToolbarState({
        past: [],
        future: [{}],
      }),
    ).toEqual({
      canUndo: false,
      canRedo: true,
    });
  });

  it("supports both actions when history allows", () => {
    expect(
      getHistoryToolbarState({
        past: [{}],
        future: [{}],
      }),
    ).toEqual({
      canUndo: true,
      canRedo: true,
    });
  });
});
