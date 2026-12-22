import { expect, it } from "vitest";
import { needsContrastStroke } from "./designNextRuntime";

it.each(["none", "#fff", "#FFFFFF", "#f0F0f0", "#fffaf2"])(
  "outlines %s on a white page", fill => expect(needsContrastStroke(fill)).toBe(true),
);

it.each(["#efefef", "#35B259", "#F81C99", "url(#fff)"])(
  "preserves %s without an extra stroke", fill => expect(needsContrastStroke(fill)).toBe(false),
);
