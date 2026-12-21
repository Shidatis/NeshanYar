"use client";

import { IconAdd, IconClose, IconMinus } from "icons";
import Button from "st/components/Button";
import Tag from "st/components/Tag";
import Toggle from "st/components/Form/Toggle";
import { cn } from "st/utils/utils";
import {
  MINUTE_STEP,
  enToFaDigits,
  formatTimeFa,
  keyToTime,
  removeSavedTime,
  timeToKey,
  to12h,
  useSavedTimes,
  type TimeParts,
} from "./datePickerTime";

type Step = 1 | -1;

/** 12-hour stepper with wraparound (12 -> 1), keeping AM/PM. */
const stepHour = (t: TimeParts, dir: Step): TimeParts => {
  const h12 = to12h(t.hour);
  const next = dir === 1 ? (h12 % 12) + 1 : h12 === 1 ? 12 : h12 - 1;
  return { ...t, hour: (next % 12) + (t.hour >= 12 ? 12 : 0) };
};

/** Snaps to MINUTE_STEP, wraps 55 -> 00 without touching the hour. */
const stepMinute = (t: TimeParts, dir: Step): TimeParts => {
  const rest = t.minute % MINUTE_STEP;
  const base = t.minute - rest;
  const next =
    dir === 1 ? base + MINUTE_STEP : rest ? base : base - MINUTE_STEP;
  return { ...t, minute: (next + 60) % 60 };
};

const setPeriod = (t: TimeParts, pm: boolean): TimeParts => ({
  ...t,
  hour: (t.hour % 12) + (pm ? 12 : 0),
});

type Props = {
  time: TimeParts;
  onTimeChange: (time: TimeParts) => void;
  saveTime: boolean;
  onSaveTimeChange: (value: boolean) => void;
  className?: string;
};

/** پنل انتخاب ساعت کنار تقویم + زمان‌های ذخیره‌شده */
const TimePanel = ({
  time,
  onTimeChange,
  saveTime,
  onSaveTimeChange,
  className,
}: Props) => {
  const savedTimes = useSavedTimes();
  const pm = time.hour >= 12;
  const currentKey = timeToKey(time);

  return (
    <div
      className={cn(
        "rounded-12r bg-surface-default p-16x gap-12x flex flex-col",
        className,
      )}
    >
      <div className="gap-12x flex items-center justify-between">
        <div className="gap-12x flex flex-col">
          <div className="gap-8x flex items-center justify-between">
            <span className="body-base text-font-default whitespace-nowrap select-none">
              ذخیره زمان
            </span>
            <Toggle
              aria-label="ذخیره زمان"
              value={saveTime}
              onChange={onSaveTimeChange}
              variant="outline"
              shape="rounded"
            />
          </div>
          <div className="gap-8x flex">
            <Tag
              size="sm"
              className="min-w-14"
              selected={!pm}
              onChange={() => onTimeChange(setPeriod(time, false))}
            >
              ق.ظ
            </Tag>
            <Tag
              size="sm"
              className="min-w-14"
              selected={pm}
              onChange={() => onTimeChange(setPeriod(time, true))}
            >
              ب.ظ
            </Tag>
          </div>
        </div>

        <div className="gap-8x flex items-center">
          <TimeStepper
            label="دقیقه"
            value={String(time.minute).padStart(2, "0")}
            onStep={(dir) => onTimeChange(stepMinute(time, dir))}
          />
          <span className="body-base text-font-neutral">:</span>
          <TimeStepper
            label="ساعت"
            value={String(to12h(time.hour))}
            onStep={(dir) => onTimeChange(stepHour(time, dir))}
          />
        </div>
      </div>

      {savedTimes.length > 0 && (
        <div className="gap-8x flex flex-wrap">
          {savedTimes.map((key) => {
            const saved = keyToTime(key);
            if (!saved) return null;
            const label = formatTimeFa(saved);
            return (
              <span
                key={key}
                className={cn(
                  "bg-surface-brandSubtle text-font-brand body-xs inline-flex items-center rounded-full border",
                  key === currentKey
                    ? "border-border-brand"
                    : "border-border-brandSubtle",
                )}
              >
                <button
                  type="button"
                  className="ps-8x py-2x cursor-pointer"
                  onClick={() => onTimeChange(saved)}
                >
                  {label}
                </button>
                <button
                  type="button"
                  aria-label={`حذف ${label}`}
                  className="ps-4x pe-6x py-2x text-font-neutral hover:text-font-error flex cursor-pointer items-center"
                  onClick={() => removeSavedTime(key)}
                >
                  <IconClose width={12} height={12} />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TimePanel;

const stepButtonClass = "bg-surface-defaultWhite size-9 px-0! md:px-0!";

const TimeStepper = ({
  label,
  value,
  onStep,
}: {
  label: string;
  value: string;
  onStep: (dir: Step) => void;
}) => (
  <div className="gap-8x flex flex-col items-center">
    <Button
      variant="outlined"
      color="ghost"
      size="md"
      iconOnly
      icon={<IconAdd width={18} height={18} />}
      aria-label={`افزایش ${label}`}
      className={stepButtonClass}
      onPress={() => onStep(1)}
    />
    <span
      aria-label={label}
      aria-live="polite"
      className="rounded-8r border-border-subtle bg-surface-defaultWhite body-base text-font-default flex size-9 items-center justify-center border"
    >
      {enToFaDigits(value)}
    </span>
    <Button
      variant="outlined"
      color="ghost"
      size="md"
      iconOnly
      icon={<IconMinus width={18} height={18} />}
      aria-label={`کاهش ${label}`}
      className={stepButtonClass}
      onPress={() => onStep(-1)}
    />
  </div>
);
