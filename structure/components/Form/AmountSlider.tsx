"use client";
import React, { useEffect, useState, useMemo } from "react";
// import { FocusRing } from "react-aria";
import {
  Slider as AriaSlider,
  type SliderProps as AriaSliderProps,
  Label,
  SliderOutput,
  SliderThumb,
  SliderTrack,
} from "react-aria-components/Slider";
import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";
import { formatNumber } from "st/utils/parser";
import { useBreakpoint } from "../Table/hook/tableHook";

const trackStyles = tv({
  base: "rounded-full cursor-pointer",
  variants: {
    orientation: {
      horizontal: "w-full h-[6px]",
      vertical: "h-full w-[6px] ml-[50%] -translate-x-[50%]",
    },
    isDisabled: {
      false: "bg-surface-brandMuted forced-colors:bg-[ButtonBorder]",
      true: "bg-neutral-200 dark:bg-neutral-800 forced-colors:bg-[ButtonBorder]",
    },
  },
});

const fillStyles = tv({
  base: "absolute rounded-full",
  variants: {
    orientation: {
      horizontal: "",
      vertical: "",
    },
    isDisabled: {
      false: "bg-surface-brandMuted",
      true: "bg-neutral-300 dark:bg-neutral-600 forced-colors:bg-[GrayText]",
    },
  },
});

const thumbStyles = tv({
  // extend: FocusRing,
  base: "w-16x h-16x group-orientation-horizontal:mt-4 group-orientation-vertical:ml-2.5 cursor-pointer rounded-full bg-primary-500 shadow-[0_0_0_8px_rgba(12,158,158,0.28)] outline-none",
  variants: {
    isDragging: {
      true: "forced-colors:bg-[ButtonBorder]",
    },
    isDisabled: {
      true: "border-neutral-300 dark:border-neutral-700 forced-colors:border-[GrayText]",
    },
  },
});

export interface SliderProps<T> extends Omit<
  AriaSliderProps<T>,
  "minValue" | "maxValue"
> {
  label?: string;
  labelClassName?: string;
  showMinMax?: boolean;
  unit?: string;
  isRange?: boolean;
  minValue?: number;
  maxValue?: number;
}

export function AmountSlider<T extends number | number[]>({
  label,
  showMinMax = true,
  labelClassName,
  unit = "",
  value,
  onChange: onChangeEnd,
  isRange: isRangeProp,
  minValue: propMinValue = 0,
  maxValue: propMaxValue = 100,
  ...props
}: SliderProps<T>) {
  const { minValue, maxValue } = useMemo(() => {
    let min = Number(propMinValue);
    let max = Number(propMaxValue);

    // اگر NaN شد، از مقدار پیش‌فرض استفاده کن
    if (isNaN(min)) min = 0;
    if (isNaN(max)) max = 100;

    // اطمینان از اینکه min < max
    if (min >= max) {
      min = 0;
      max = 100;
    }

    return { minValue: min, maxValue: max };
  }, [propMinValue, propMaxValue]);

  // مقداردهی ایمن برای value
  const safeValue = useMemo(() => {
    if (value === undefined || value === null) {
      if (isRangeProp) {
        return [minValue, maxValue] as T;
      }
      return minValue as T;
    }

    if (isRangeProp && Array.isArray(value)) {
      const start = Number(value[0]);
      const end = Number(value[1]);

      const validStart = isNaN(start)
        ? minValue
        : Math.max(minValue, Math.min(maxValue, start));
      const validEnd = isNaN(end)
        ? maxValue
        : Math.max(minValue, Math.min(maxValue, end));

      return [validStart, validEnd] as T;
    }

    const numValue = Number(value);
    const validValue = isNaN(numValue)
      ? minValue
      : Math.max(minValue, Math.min(maxValue, numValue));

    return validValue as T;
  }, [value, isRangeProp, minValue, maxValue]);

  const [localValue, setLocalValue] = useState<T>(safeValue);

  const breakpoint = useBreakpoint();
  const closeDistance = {
    xs: 0.58,
    sm: 0.45,
    md: 0.32,
    lg: 0.19,
    xl: 0.15,
    "2xl": 0.12,
  };
  const closeThreshold = closeDistance[breakpoint] ?? 0.12;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalValue(safeValue);
  }, [safeValue, isRangeProp]);

  const hasMinMax =
    minValue !== undefined &&
    maxValue !== undefined &&
    !isNaN(minValue) &&
    !isNaN(maxValue);

  return (
    <AriaSlider
      {...props}
      value={localValue}
      onChange={(newValue) => {
        setLocalValue(newValue as T);
        onChangeEnd?.(newValue as T);
      }}
      onChangeEnd={(newValue) => {
        setLocalValue(newValue as T);
        onChangeEnd?.(newValue as T);
      }}
      minValue={minValue}
      maxValue={maxValue}
      className={cn("gap-12x flex flex-col px-4", props.className)}
    >
      {label ? (
        <Label className={cn("body-base text-font-default", labelClassName)}>
          {label}
        </Label>
      ) : null}

      {showMinMax && hasMinMax && (
        <div className="body-base text-font-default flex w-full justify-between">
          <span>پایان: {formatNumber(maxValue, "en") + " " + unit}</span>
          <span>شروع از: {formatNumber(minValue, "en") + " " + unit}</span>
        </div>
      )}

      <SliderTrack className="group orientation-horizontal:h-8x orientation-vertical:w-5 orientation-vertical:h-38 col-span-2 flex items-center">
        {({ state, ...renderProps }) => (
          <>
            <div className={trackStyles(renderProps)} />

            {state.values.length === 1 ? (
              <div
                className={fillStyles(renderProps)}
                style={
                  { "--size": state.getThumbPercent(0) * 100 + "%" } as any
                }
              />
            ) : state.values.length === 2 ? (
              <div
                className={fillStyles(renderProps)}
                style={
                  {
                    "--start": state.getThumbPercent(0) * 100 + "%",
                    "--size":
                      (state.getThumbPercent(1) - state.getThumbPercent(0)) *
                        100 +
                      "%",
                  } as any
                }
              />
            ) : null}

            {state.values.map((_, i) => (
              <SliderThumb key={i} index={i} className={thumbStyles} />
            ))}
          </>
        )}
      </SliderTrack>

      <SliderOutput className="text-font-brand body-base relative h-6 w-full">
        {({ state }) => {
          const isRange = state.values.length === 2 || isRangeProp;

          if (isRange && state.values.length === 2) {
            const startPercent = state.getThumbPercent(0);
            const endPercent = state.getThumbPercent(1);

            const isClose =
              Math.abs(endPercent - startPercent) < closeThreshold;

            if (isClose) {
              const centerPercent = (startPercent + endPercent) / 2;

              const positionClass =
                centerPercent < 0.15
                  ? "translate-x-0"
                  : centerPercent > 0.85
                    ? "-translate-x-full"
                    : "-translate-x-1/2";

              return (
                <div
                  className={cn(
                    "body-base absolute whitespace-nowrap",
                    positionClass,
                  )}
                  style={{
                    left: `${centerPercent * 100}%`,
                  }}
                >
                  از {formatNumber(Number(state.values[0]), "en")} تا{" "}
                  {formatNumber(Number(state.values[1]), "en")} {unit}
                </div>
              );
            }
            return (
              <>
                {state.values.map((val, i) => {
                  const percent = state.getThumbPercent(i);
                  const positionClass =
                    percent < 0.08
                      ? "translate-x-0"
                      : percent > 0.92
                        ? "-translate-x-full"
                        : "-translate-x-1/2";

                  return (
                    <div
                      key={i}
                      className={cn(
                        "body-base absolute whitespace-nowrap",
                        positionClass,
                      )}
                      style={{
                        left: `${percent * 100}%`,
                      }}
                    >
                      {formatNumber(Number(val), "en")} {unit}
                    </div>
                  );
                })}
              </>
            );
          }

          // حالت single
          return (
            <>
              {state.values.map((val, i) => {
                const percent = state.getThumbPercent(i);
                const positionClass =
                  percent < 0.08
                    ? "translate-x-0"
                    : percent > 0.92
                      ? "-translate-x-full"
                      : "-translate-x-1/2";

                return (
                  <div
                    key={i}
                    className={cn(
                      "body-base absolute whitespace-nowrap",
                      positionClass,
                    )}
                    style={{
                      left: `${percent * 100}%`,
                    }}
                  >
                    {formatNumber(Number(val), "en")} {unit}
                  </div>
                );
              })}
            </>
          );
        }}
      </SliderOutput>
    </AriaSlider>
  );
}
