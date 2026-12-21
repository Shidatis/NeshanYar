import { describe, expect, it, vi } from "vitest";

import { completeMarqueeSelection } from "./completeMarqueeSelection";

describe("Complete Marquee Selection", () => {
  function createActions() {
    return {
      selectItems: vi.fn(),
      clearSelection: vi.fn(),
    };
  }

  it("replaces selection after normal marquee", () => {
    const actions = createActions();

    completeMarqueeSelection(
      {
        ids: ["rect-a", "rect-b"],
        mode: "replace",
      },
      false,
      actions,
    );

    expect(actions.selectItems).toHaveBeenCalledWith(
      ["rect-a", "rect-b"],
      "replace",
      { styleOwner: "first" },
    );

    expect(actions.clearSelection).not.toHaveBeenCalled();
  });

  it("adds items after Shift + Drag", () => {
    const actions = createActions();

    completeMarqueeSelection(
      {
        ids: ["rect-b"],
        mode: "add",
      },
      true,
      actions,
    );

    expect(actions.selectItems).toHaveBeenCalledWith(["rect-b"], "add", {
      preserveStyleOwner: true,
    });
  });

  it("clears selection after normal empty click", () => {
    const actions = createActions();

    completeMarqueeSelection(null, false, actions);

    expect(actions.clearSelection).toHaveBeenCalledOnce();

    expect(actions.selectItems).not.toHaveBeenCalled();
  });

  it("preserves selection after Shift + empty click", () => {
    const actions = createActions();

    completeMarqueeSelection(null, true, actions);

    expect(actions.clearSelection).not.toHaveBeenCalled();

    expect(actions.selectItems).not.toHaveBeenCalled();
  });

  it("can replace selection with an empty result", () => {
    const actions = createActions();

    completeMarqueeSelection(
      {
        ids: [],
        mode: "replace",
      },
      false,
      actions,
    );

    expect(actions.selectItems).toHaveBeenCalledWith([], "replace", {
      styleOwner: "first",
    });
  });
});
