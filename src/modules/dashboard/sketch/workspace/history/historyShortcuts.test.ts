import { describe, expect, it } from "vitest";

import {
  resolveHistoryShortcut,
  type HistoryShortcutEvent,
} from "./historyShortcuts";

function shortcut(
  key: string,
  modifiers: Partial<HistoryShortcutEvent> = {},
): HistoryShortcutEvent {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...modifiers,
  };
}

describe("History keyboard shortcuts", () => {
  it("supports shifted Persian keys and fallback without code", () => {
    const ctrl = { ctrlKey: true };
    expect(
      resolveHistoryShortcut(
        shortcut("ك", { ...ctrl, code: "KeyZ", shiftKey: true }),
      ),
    ).toBe("redo");
    expect(resolveHistoryShortcut(shortcut("ظ", ctrl))).toBe("undo");
    expect(resolveHistoryShortcut(shortcut("غ", ctrl))).toBe("redo");
    expect(resolveHistoryShortcut(shortcut("غ"))).toBeNull();
  });

  it("recognizes Ctrl+Z as Undo", () => {
    expect(resolveHistoryShortcut(shortcut("z", { ctrlKey: true }))).toBe(
      "undo",
    );
  });

  it("recognizes Ctrl+Y as Redo", () => {
    expect(resolveHistoryShortcut(shortcut("y", { ctrlKey: true }))).toBe(
      "redo",
    );
  });

  it("recognizes Ctrl+Shift+Z as Redo", () => {
    expect(
      resolveHistoryShortcut(
        shortcut("Z", {
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe("redo");
  });

  it("recognizes Cmd+Z as Undo", () => {
    expect(resolveHistoryShortcut(shortcut("z", { metaKey: true }))).toBe(
      "undo",
    );
  });

  it("recognizes Cmd+Shift+Z as Redo", () => {
    expect(
      resolveHistoryShortcut(
        shortcut("z", {
          metaKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe("redo");
  });

  it("recognizes Ctrl+Z on a Persian layout by physical key", () => {
    expect(
      resolveHistoryShortcut(shortcut("ظ", { code: "KeyZ", ctrlKey: true })),
    ).toBe("undo");
  });

  it("recognizes Ctrl+Y on a Persian layout by physical key", () => {
    expect(
      resolveHistoryShortcut(shortcut("غ", { code: "KeyY", ctrlKey: true })),
    ).toBe("redo");
  });

  it("ignores Z without modifier", () => {
    expect(resolveHistoryShortcut(shortcut("z"))).toBeNull();
  });

  it("ignores unrelated shortcuts", () => {
    expect(resolveHistoryShortcut(shortcut("s", { ctrlKey: true }))).toBeNull();
  });

  it("ignores shortcuts with Alt", () => {
    expect(
      resolveHistoryShortcut(
        shortcut("z", {
          ctrlKey: true,
          altKey: true,
        }),
      ),
    ).toBeNull();
  });
});
