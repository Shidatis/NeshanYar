import { describe, expect, it } from "vitest";
import { findMissingCharacters, maskMissingCharacters, fontCoverageMessage } from "./fontCoverage";
const font = { charToGlyphIndex: (character: string) => /[yo ks😀]/u.test(character) ? 0 : 1 };
describe("font coverage", () => {
  it("finds unique missing code points without rejecting Persian join controls or whitespace", () => {
    expect(findMissingCharacters("سلام yooky s\nمی‌خواهم\u200d\u200e\ufe0f", font)).toEqual(["y", "o", "k", "s"]);
  });
  it("masks only unsupported characters and preserves the source", () => {
    const source = "سلام sky 😀";
    const missing = findMissingCharacters(source, font);
    expect(maskMissingCharacters(source, missing)).toBe("سلام ��� �");
    expect(source).toBe("سلام sky 😀");
    expect(maskMissingCharacters(source, [])).toBe(source);
  });
  it("reports unavailable coverage instead of treating it as supported", () => {
    expect(() => findMissingCharacters("hello", {})).toThrow();
  });
  it("uses ASCII counts in the warning", () => {
    expect(fontCoverageMessage("B Arabic Style", ["y", "s"])).toContain("2 نویسه");
  });
});
