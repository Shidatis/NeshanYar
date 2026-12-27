import { expect, it } from "vitest";
import { shortcutCode } from "./shortcutCode";
import { resolveClipboardShortcut } from "./canvas/controllers/clipboardShortcuts";
import { resolveHistoryShortcut } from "./history/historyShortcuts";

const base = {
  ctrlKey: true,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  target: null,
  isComposing: false,
  repeat: false,
  defaultPrevented: false,
};

it.each([
  ["ز", "KeyC", "copy"],
  ["ر", "KeyV", "paste"],
  ["ی", "KeyD", "duplicate"],
  ["с", "KeyC", "copy"],
  ["м", "KeyV", "paste"],
  ["ي", "KeyD", "duplicate"],
  ["ç", "KeyC", "copy"],
  ["ی", "", "duplicate"],
  ["ر", "Unidentified", "paste"],
])("resolves %s via %s for Ctrl and Command", (key, code, action) => {
  for (const ctrlKey of [true, false]) {
    const event = { ...base, key, code, ctrlKey, metaKey: !ctrlKey };
    expect(resolveClipboardShortcut(event, null, true, false)).toBe(action);
    expect(
      resolveClipboardShortcut(event, { closest: () => true }, true, false),
    ).toBeNull();
    expect(
      resolveClipboardShortcut(
        { ...event, isComposing: true },
        null,
        true,
        false,
      ),
    ).toBeNull();
  }
});

it("uses physical keys even when a layout swaps Latin letters", () => {
  expect(resolveHistoryShortcut({ ...base, key: "y", code: "KeyZ" })).toBe(
    "undo",
  );
  expect(resolveHistoryShortcut({ ...base, key: "z", code: "KeyY" })).toBe(
    "redo",
  );
  expect(shortcutCode({ key: "a", code: "KeyQ" })).toBe("KeyQ");
});

it.each([
  "A",
  "B",
  "C",
  "D",
  "E",
  "G",
  "H",
  "L",
  "P",
  "Q",
  "R",
  "T",
  "U",
  "V",
  "Y",
  "Z",
])("keeps Key%s independent of the current script", (letter) => {
  const code = "Key" + letter;
  for (const key of ["あ", "ض", "ש", "Ж", "Ω", "Dead"]) {
    expect(shortcutCode({ key, code })).toBe(code);
  }
});

it("resolves Persian Q without a physical key code", () => {
  expect(shortcutCode({ key: "ض" })).toBe("KeyQ");
});
