"use client";

import {
  Meter as AriaMeter,
  Label,
  type MeterProps as AriaMeterProps,
} from "react-aria-components/Meter";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";

export interface MeterProps extends AriaMeterProps {
  label?: string;
}

export function Meter({ label, ...props }: MeterProps) {
  return (
    <AriaMeter
      {...props}
      className={cn("gap-8x flex w-full flex-col items-center", props.className)}
    >
      {({ percentage, valueText }) => (
        <>
          {label && (
            <Label className="body-base text-font-default w-full text-start">
              {label}
            </Label>
          )}
          <div className="bg-surface-brandMuted relative h-32x w-full overflow-hidden rounded-full">
            <div
              className="bg-primary-500 absolute inset-y-0 start-0 rounded-full transition-[width] duration-300"
              style={{ width: `${percentage}%` }}
            />
            <span className="body-base text-font-inverse absolute inset-0 flex items-center justify-center">
              {formatNumber(Math.round(percentage))}٪
            </span>
          </div>
          {valueText ? (
            <span className="body-base text-info-400 text-center">
              {valueText}
            </span>
          ) : null}
        </>
      )}
    </AriaMeter>
  );
}
