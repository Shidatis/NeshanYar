import { useEffect, useMemo, useState } from "react";
import {
  getLoadedFont,
  loadFont,
  type ParsedFont,
} from "../../../domain/text/curves/fontLoader";
import { findMissingCharacters } from "../../../domain/text/fontCoverage";

type Coverage =
  | { status: "ready"; missing: string[] }
  | { status: "loading"; missing: string[] }
  | { status: "error"; missing: string[]; message: string };
const pending: Coverage = { status: "loading", missing: [] };
const empty: Coverage = { status: "ready", missing: [] };

export function useFontCoverage(text: string, family: string): Coverage {
  const cached = useMemo(() => family ? getLoadedFont(family)?.font : undefined, [family]);
  const [result, setResult] = useState<{
    family: string;
    font?: ParsedFont;
    error?: boolean;
  } | null>(null);
  const hasText = Boolean(text.trim());
  useEffect(() => {
    if (!family || cached) return;
    let active = true;
    void loadFont(family).then(
      ({ font }) => {
        if (active) setResult({ family, font });
      },
      () => {
        if (active) setResult({ family, error: true });
      },
    );
    return () => {
      active = false;
    };
  }, [family, cached]);
  const current = result?.family === family ? result : null;
  const font = cached ?? current?.font;
  return useMemo<Coverage>(() => {
    if (!hasText) return empty;
    const error: Coverage = {
      status: "error",
      missing: [],
      message: `بررسی فونت «${family}» ناموفق بود؛ فونت دیگری انتخاب کنید.`,
    };
    if (!font) return current?.error ? error : pending;
    try {
      return { status: "ready", missing: findMissingCharacters(text, font) };
    } catch {
      return error;
    }
  }, [text, family, hasText, font, current?.error]);
}
