import type { ParsedFont } from "./curves/fontLoader";

// Formatting controls (including Persian ZWNJ) do not require visible glyphs.
const invisible = /[\s\p{Default_Ignorable_Code_Point}]/u;
export function findMissingCharacters(text: string, font: Pick<ParsedFont, "charToGlyphIndex">): string[] {
  if (!font.charToGlyphIndex) throw new Error("بررسی نویسه‌های فونت امکان‌پذیر نیست.");
  return [...new Set(Array.from(text).filter(character =>
    !invisible.test(character) && !font.charToGlyphIndex!(character)))];
}

export function maskMissingCharacters(text: string, missing: readonly string[]): string {
  if (!missing.length) return text;
  const unsupported = new Set(missing);
  return Array.from(text, character => unsupported.has(character) ? "�" : character).join("");
}

export function fontCoverageMessage(family: string, missing: readonly string[]): string {
  return `فونت «${family}» از ${missing.length} نویسه پشتیبانی نمی‌کند: ${missing.join("، ")}. فونت را تغییر دهید.`;
}
