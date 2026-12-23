import { expect, it } from "vitest";
import { needsContrastStroke } from "./designNextRuntime";

it("keeps the fallback outline for unfilled shapes", () => {
  expect(needsContrastStroke("none")).toBe(true);
});

it.each(["#fff", "#FFFFFF", "#f0F0f0", "#fffaf2", "#efefef", "#35B259", "#F81C99", "url(#fff)"])(
  "preserves %s without an extra stroke", fill => expect(needsContrastStroke(fill)).toBe(false),
);
