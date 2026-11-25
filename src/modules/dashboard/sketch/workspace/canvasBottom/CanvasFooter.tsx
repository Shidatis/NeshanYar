import { memo } from "react";
import { IconMaximizeSquare } from "icons";
import StepperInput from "st/components/Form/StepperInput";

import {
  MIN_ZOOM,
  MAX_ZOOM,
} from "@/modules/dashboard/sketch/application/viewport/viewport";

/**
 * E-41-E-1-Fix display contract: the zoom percent is rounded ONLY for
 * display (at most 2 decimals, trailing zeros trimmed: 37.159259 -> 37.16,
 * 50.00 -> 50). ViewportStore keeps the real zoom; non-finite input is
 * passed through unchanged (the footer never invents a value).
 */
export function formatZoomPercent(percent: number): number {
  if (!Number.isFinite(percent)) return percent;
  const rounded = Number(percent.toFixed(2));
  return rounded === 0 ? 0 : rounded;
}

interface CanvasFooterProps {
  zoomPercent?: number;
  onZoomChange?: (percent: number) => void;
  /** E-41-E-1: Fit to Page command (a one-shot action, not a tool). */
  onFitToPage?: () => void;
}

const CanvasFooter = ({
  zoomPercent = 100,
  onZoomChange,
  onFitToPage,
}: CanvasFooterProps) => {
  const displayPercent = formatZoomPercent(zoomPercent);
  const hint = "مرکز زوم: چرخ ماوس، نشانگر؛ کنترل پایین، مرکز نما";
  return (
    // E-41-E-1-Fix: one fixed-height row at every width. The hint never
    // wraps: it is truncated, and hidden below a 36rem footer width
    // (container query, so it follows the canvas width, not the window).
    <div className="bg-surface-subtle p-8x gap-8x border-border-subtle @container flex w-full shrink-0 flex-row items-center justify-between border">
      <div className="gap-8x text-font-default flex w-full min-w-0 flex-row items-center overflow-hidden whitespace-nowrap">
        <p className="body-base shrink-0">زوم:</p>
        <p className="body-base shrink-0">{displayPercent}%</p>
        <span aria-hidden="true" className="@max-xl:hidden">
          —
        </span>
        <p className="body-base min-w-0 truncate @max-xl:hidden" title={hint}>
          {hint}
        </p>
      </div>
      <StepperInput
        value={displayPercent}
        syncInputWithValue
        commitOnBlur
        min={MIN_ZOOM * 100}
        max={MAX_ZOOM * 100}
        step={10}
        allowDecimal
        className="border-border-subtle w-fit min-w-[140px] rounded-full border"
        onChange={(value) => {
          if (
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value <= 0
          )
            return;
          onZoomChange?.(
            Math.min(MAX_ZOOM * 100, Math.max(MIN_ZOOM * 100, value)),
          );
        }}
        Right={<span>%</span>}
      />
      <button
        type="button"
        data-fit-to-page
        title="Fit to Page"
        aria-label="Fit to Page"
        className="border-border-subtle text-font-default hover:bg-surface-defaultWhite focus-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border"
        onClick={() => onFitToPage?.()}
      >
        <IconMaximizeSquare />
      </button>
    </div>
  );
};

export default memo(CanvasFooter);
