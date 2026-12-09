import { useFontCoverage } from "./useFontCoverage";
import { fontCoverageMessage } from "../../../domain/text/fontCoverage";
import type { TextItem } from "../../../domain/documents";

export default function SketchFontCoverageNotice({ item }: { item: TextItem }) {
  const coverage = useFontCoverage(item.text, item.fontFamily);
  if (!item.text.trim() || (coverage.status === "ready" && !coverage.missing.length)) return null;
  const message = coverage.status === "loading" ? "در حال بررسی فونت…" : coverage.status === "error" ? coverage.message : fontCoverageMessage(item.fontFamily, coverage.missing);
  return <div role="status" aria-live="polite" dir="rtl"
    className="pointer-events-none absolute inset-x-2 top-2 z-10 mx-auto w-fit max-w-full rounded-lg border border-border-subtle bg-surface-defaultWhite px-3 py-2 text-sm text-font-error shadow-sm">
    {message}
  </div>;
}
