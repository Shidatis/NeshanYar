import { createContext, useContext, useEffect, useState } from "react";
import Button from "st/components/Button";
import type { SketchSession } from "../../application/editor/SketchSession";
import { toDocumentUnit, type SketchDocument } from "../../domain/documents";
import { NestingPathError, type ExportIssue } from "../../commands/export/prepareNestingPaths";

// Both SVG serializers flatten the page into 1000 drawing units per cm.
const scale = toDocumentUnit(1, "cm") / 1000;

type Report = { issues: ExportIssue[]; active: number };
export const ExportDiagnosticContext = createContext<{
  report: Report;
  focus: (index: number) => void;
  dismiss: () => void;
} | null>(null);

export function useExportDiagnostics(session: SketchSession) {
  const [report, setReport] = useState<Report | null>(null);
  useEffect(() => {
    let previous = session.documentStore.getState().getDocument();
    return session.documentStore.subscribe(() => {
      const current = session.documentStore.getState().getDocument();
      if (current !== previous) setReport(null);
      previous = current;
    });
  }, [session]);

  function show(issues: ExportIssue[], active: number) {
    setReport({ issues, active });
    const { x, y } = issues[active].point;
    session.focusExportPoint({ x: x * scale, y: y * scale });
  }

  async function exportSvg(doc: SketchDocument) {
    setReport(null);
    const { exportDocumentToSvg } = await import("../../commands/export/exportDocumentToSvg");
    try {
      return await exportDocumentToSvg(doc);
    } catch (error) {
      if (!(error instanceof NestingPathError) || !error.issues.length ||
          session.documentStore.getState().getDocument() !== doc) throw error;
      show(error.issues, 0);
      return null;
    }
  }

  return {
    exportSvg,
    diagnostic: report && {
      report,
      dismiss: () => setReport(null),
      focus: (index: number) => show(report.issues, index),
    },
  };
}

export function ExportMarkers({ zoom }: { zoom: number }) {
  const diagnostic = useContext(ExportDiagnosticContext);
  if (!diagnostic) return null;
  const { active, issues } = diagnostic.report;
  return (
    <g pointerEvents="none" fill="none" aria-hidden="true" data-export-markers="">
      <path d={issues[active].d} transform={`scale(${scale})`} stroke="#dc2626"
        strokeWidth={2} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
      {issues.map(({ point }, i) => (
        <g key={i} transform={`translate(${point.x * scale} ${point.y * scale}) scale(${1 / zoom})`}>
          <circle r={i === active ? 12 : 7} stroke="white" strokeWidth={5} />
          <circle r={i === active ? 12 : 7} stroke="#dc2626" strokeWidth={2.5} />
          <circle r={3} fill="#dc2626" stroke="white" />
        </g>
      ))}
    </g>
  );
}

export function ExportWarning() {
  const diagnostic = useContext(ExportDiagnosticContext);
  if (!diagnostic) return null;
  const { report: { active, issues }, focus, dismiss } = diagnostic;
  return (
    <div dir="rtl" className="absolute inset-x-2 top-2 z-20 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-2 rounded-lg border border-red-500 bg-surface-default p-2 text-sm text-font-default shadow-md">
      <span role="status">خروجی متوقف شد. خودتقاطع یا اتصال مسیر {issues[active].index} را بررسی کنید.</span>
      <Button size="sm" variant="outlined" onPress={() => focus(active)}>نمایش نقطه</Button>
      {issues.length > 1 && (
        <Button size="sm" variant="outlined" onPress={() => focus((active + 1) % issues.length)}>
          نقطهٔ بعدی ({active + 1} از {issues.length})
        </Button>
      )}
      <Button size="sm" color="ghost" onPress={dismiss}>بستن</Button>
    </div>
  );
}
