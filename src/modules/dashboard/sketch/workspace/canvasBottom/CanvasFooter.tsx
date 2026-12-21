import {
  MIN_ZOOM,
  MAX_ZOOM,
  ZOOM_FACTOR,
} from "../../application/viewport/viewport";
import { memo } from "react";
import { IconAdd, IconMaximizeSquare, IconMinus } from "icons";
import Button from "st/components/Button";

/**
 * E-41-E-1-Fix display contract: the zoom percent is rounded ONLY for
 * display (at most 2 decimals, trailing zeros trimmed: 37.159259 -> 37.16,
 * 50.00 -> 50). ViewportStore keeps the real zoom; non-finite input is
 * passed through unchanged (the footer never invents a value).
 */
export function formatZoomPercent(percent: number): number {
  if (!Number.isFinite(percent)) return percent;

  if (percent > 0 && percent < 1) {
    return Number(percent.toPrecision(3));
  }

  return Number(percent.toFixed(2));
}

interface CanvasFooterProps {
  operationStatus?: string;
  zoomPercent?: number;
  onZoomChange?: (percent: number) => void;
  /** E-41-E-1: Fit to Page command (a one-shot action, not a tool). */
  onFitToPage?: () => void;
}

const CanvasFooter = ({
  operationStatus,
  zoomPercent = 100,
  onZoomChange,
  onFitToPage,
}: CanvasFooterProps) => {
  const validZoom = Number.isFinite(zoomPercent) && zoomPercent > 0;
  const hint = "مرکز زوم: چرخ ماوس، نشانگر؛ کنترل پایین، مرکز نما";
  return (
    // E-41-E-1-Fix: one fixed-height row at every width. The hint never
    // wraps: it is truncated, and hidden below a 36rem footer width
    // (container query, so it follows the canvas width, not the window).
    <div className="bg-surface-subtle p-8x gap-8x border-border-subtle @container flex w-full shrink-0 flex-row items-center justify-between border">
      <div className="gap-8x text-font-default flex w-full min-w-0 flex-row items-center overflow-hidden whitespace-nowrap">
        <p className="body-base shrink-0">
          زوم: {formatZoomPercent(zoomPercent)}%
        </p>

        <span aria-hidden="true" className="@max-xl:hidden">
          —
        </span>
        <p
          role="status"
          aria-live="polite"
          className="body-base min-w-0 truncate"
          title={operationStatus ?? hint}
        >
          {operationStatus ?? "آماده طراحی"}
        </p>
      </div>
      <div className="p-8x border-border-subtle bg-surface-default gap-8x flex items-center rounded-full border">
        <Button
          color="ghost"
          size="sm"
          iconOnly
          variant="outlined"
          className="p-4x! rounded-full shadow-sm"
          aria-label="کاهش بزرگنمایی"
          isDisabled={!validZoom || zoomPercent <= MIN_ZOOM * 100}
          onPress={() => {
            if (validZoom)
              onZoomChange?.(
                Math.max(MIN_ZOOM * 100, zoomPercent / ZOOM_FACTOR),
              );
          }}
        >
          <IconMinus width={16} height={16} />
        </Button>

        <Button
          color="ghost"
          size="sm"
          variant="outlined"
          iconOnly
          className="p-4x! rounded-full shadow-sm"
          aria-label="افزایش بزرگنمایی"
          isDisabled={!validZoom || zoomPercent >= MAX_ZOOM * 100}
          onPress={() => {
            if (validZoom)
              onZoomChange?.(
                Math.min(MAX_ZOOM * 100, zoomPercent * ZOOM_FACTOR),
              );
          }}
        >
          <IconAdd width={16} height={16} />
        </Button>
      </div>
      <Button
        color="ghost"
        size="sm"
        variant="outlined"
        iconOnly
        className="border-border-subtle text-font-default hover:bg-surface-default focus-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-sm"
        data-fit-to-page=""

        aria-label="Fit to Page"
        icon={<IconMaximizeSquare />}
        onPress={onFitToPage}
      />
    </div>
  );
};

export default memo(CanvasFooter);
