import { expect, it } from "vitest";
import { designShortcut, designShortcuts, nudgeMm } from "./designShortcuts";

function keys(binding: string, key = "ض") {
  const parts = binding.split("+");
  const name = parts.pop()!;
  return {
    key,
    code: /^[A-Z]$/.test(name) ? "Key" + name : name,
    ctrlKey: parts.includes("Ctrl"),
    metaKey: false,
    altKey: parts.includes("Alt"),
    shiftKey: parts.includes("Shift"),
  };
}

for (const [command, binding, , alternate] of designShortcuts) {
  it("resolves " + binding + " and its alternatives across layouts", () => {
    for (const combo of [binding, alternate]) {
      if (!combo) continue;
      for (const key of ["ض", "q", "ژ", "Dead"]) {
        const event = keys(combo, key);
        expect(designShortcut(event)).toBe(command);
        if (event.ctrlKey) {
          expect(designShortcut({ ...event, ctrlKey: false, metaKey: true })).toBe(command);
        }
      }
    }
  });
}

it("leaves existing and modified shortcuts alone", () => {
  for (const key of ["Ctrl+Shift+Q", "Ctrl+Y", "Ctrl+V", "Ctrl+Alt+K", "Shift+F4", "Ctrl+Tab", "C", "T"]) {
    expect(designShortcut(keys(key))).toBeUndefined();
  }
});

it("uses millimeter steps with physical directions in RTL", () => {
  expect(nudgeMm(keys("ArrowLeft"))).toEqual({ x: -1, y: 0 });
  expect(nudgeMm(keys("Shift+ArrowUp"))).toEqual({ x: 0, y: -10 });
  expect(nudgeMm(keys("Ctrl+ArrowRight"))).toEqual({ x: 0.1, y: 0 });
  expect(nudgeMm(keys("ArrowDown"))).toEqual({ x: 0, y: 1 });
  expect(nudgeMm(keys("Alt+ArrowDown"))).toBeUndefined();
});
