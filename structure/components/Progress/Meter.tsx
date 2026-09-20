"use client";
import { I18nProvider } from "react-aria-components";
import {
  Meter as AriaMeter,
  Label,
  type MeterProps as AriaMeterProps,
} from "react-aria-components/Meter";
import { cn } from "st/utils/utils";

export interface MeterProps extends AriaMeterProps {
  label?: string;
}

export function Meter({ label, ...props }: MeterProps) {
  return (
    <AriaMeter
      {...props}
      className={cn(props.className, "gap-2x flex w-full flex-col")}
    >
      {({ percentage, valueText }) => (
        <>
          <div className="flex justify-between gap-2">
            {label && <Label>{label}</Label>}
            {/* <span
              className={`text-sm ${percentage >= 80 ? 'text-red-600 dark:text-red-500' : 'text-neutral-600 dark:text-neutral-400'}`}>
              {percentage >= 80 && (
                <AlertTriangle
                  aria-label="Alert"
                  className="inline-block w-4 h-4 align-text-bottom"
                />
              )}
              {' ' + valueText}
            </span> */}
          </div>
          <div className="bg-surface-subtle relative  h-2 w-full max-w-full rounded-full outline -outline-offset-1 outline-transparent dark:bg-neutral-700">
            <div
              className={`absolute top-0 right-0 h-full rounded-full ${getColor(percentage)} forced-colors:bg-[Highlight]`}
              style={{ width: percentage + "%" }}
            />
          </div>
        </>
      )}
    </AriaMeter>
  );
}

function getColor(percentage: number) {
  //   if (percentage < 70) {
  //     return "bg-green-600";
  //   }

  //   if (percentage < 80) {
  //     return "bg-orange-500";
  //   }

  return "bg-background-primaryDark";
}
