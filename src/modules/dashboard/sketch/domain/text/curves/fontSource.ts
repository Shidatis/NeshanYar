const stylesheetSources = new Map<string, string>();
const customSources = new Map<string, string>();
export function registerFontSource(family: string, url: string): void {
  customSources.set(normalizeFamily(family), url);
}

function normalizeFamily(value: string): string {
  return value
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase();
}

function findFontSource(
  rules: CSSRuleList,
  family: string,
  baseUrl: string,
): string | null {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSFontFaceRule) {
      const name = normalizeFamily(rule.style.getPropertyValue("font-family"));

      if (name !== family) continue;

      const src = rule.style.getPropertyValue("src");

      const matches = src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi);

      for (const match of matches) {
        const url = new URL(match[1], baseUrl);

        if (/\.(ttf|otf)$/i.test(url.pathname)) {
          return url.href;
        }
      }
    }

    if (rule instanceof CSSImportRule && rule.styleSheet) {
      const result = findInStyleSheet(rule.styleSheet, family);

      if (result) return result;
    }
  }

  return null;
}

function findInStyleSheet(sheet: CSSStyleSheet, family: string): string | null {
  try {
    return findFontSource(
      sheet.cssRules,
      family,
      sheet.href ?? document.baseURI,
    );
  } catch {
    return null;
  }
}

export function resolveFontSource(fontFamily: string): string {
  const family = normalizeFamily(fontFamily);
  const custom = customSources.get(family);
  if (custom) return custom;
  const cached = stylesheetSources.get(family);
  if (cached) return cached;

  for (const sheet of Array.from(document.styleSheets)) {
    const source = findInStyleSheet(sheet, family);

    if (source) {
      stylesheetSources.set(family, source);
      return source;
    }
  }

  throw new Error(`فایل TTF/OTF برای فونت «${fontFamily}» یافت نشد.`);
}
