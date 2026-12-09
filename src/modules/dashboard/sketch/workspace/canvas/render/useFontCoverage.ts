import { useEffect, useState } from "react";
import { loadFont } from "../../../domain/text/curves/fontLoader";
import { findMissingCharacters } from "../../../domain/text/fontCoverage";

type Coverage = { status: "ready"; missing: string[] } | { status: "loading"; missing: string[] } | { status: "error"; missing: string[]; message: string };
const pending: Coverage = { status: "loading", missing: [] };
const empty: Coverage = { status: "ready", missing: [] };

export function useFontCoverage(text: string, family: string): Coverage {
  const key = JSON.stringify([family, text]);
  const [result, setResult] = useState<{ key: string; coverage: Coverage } | null>(null);
  useEffect(() => {
    if (!text.trim()) return;
    let active = true;
    void loadFont(family).then(({ font }) => findMissingCharacters(text, font)).then(
      missing => { if (active) setResult({ key, coverage: { status: "ready", missing } }); },
      () => { if (active) setResult({ key, coverage: { status: "error", missing: [], message: `بررسی فونت «${family}» ناموفق بود؛ فونت دیگری انتخاب کنید.` } }); },
    );
    return () => { active = false; };
  }, [text, family, key]);
  return !text.trim() ? empty : result?.key === key ? result.coverage : pending;
}
