import type { ParsedFont } from "./curves/fontLoader";

// Formatting controls (including Persian ZWNJ) do not require visible glyphs.
const invisible = /[\s\p{Default_Ignorable_Code_Point}]/u;
const characterCoverage = new WeakMap<object, Map<string, boolean>>();
export function findMissingCharacters(
  text: string,
  font: Pick<ParsedFont, "charToGlyphIndex">,
): string[] {
  if (!font.charToGlyphIndex)
    throw new Error("بررسی نویسه‌های فونت امکان‌پذیر نیست.");
  let cached = characterCoverage.get(font);
  if (!cached) {
    cached = new Map();
    characterCoverage.set(font, cached);
  }
  return [...new Set(text)].filter((character) => {
    if (invisible.test(character)) return false;
    let supported = cached.get(character);
    if (supported === undefined) {
      supported = Boolean(font.charToGlyphIndex!(character));
      cached.set(character, supported);
    }
    return !supported;
  });
}

export function maskMissingCharacters(
  text: string,
  missing: readonly string[],
): string {
  if (!missing.length) return text;
  const unsupported = new Set(missing);
  return Array.from(text, (character) =>
    unsupported.has(character) ? "�" : character,
  ).join("");
}

export function fontCoverageMessage(
  family: string,
  missing: readonly string[],
): string {
  return `فونت «${family}» از ${missing.length} نویسه پشتیبانی نمی‌کند: ${missing.join("، ")}. فونت را تغییر دهید.`;
}
