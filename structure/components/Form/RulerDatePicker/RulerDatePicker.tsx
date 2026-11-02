"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useOverlayTrigger } from "react-aria";
import { useOverlayTriggerState } from "react-stately";
import { Input } from "react-aria-components";
import FieldFrame from "../FieldFrame";
import RulerPopup from "./RulerPopup";
import "./rulerDatePicker.css";
import { DefaultFieldProps } from "st/types/elementTypes";
import { IconCalendar } from "icons";
import { cn } from "st/utils/utils";
import Button from "st/components/Button";
import {
  MINUTE_STEP,
  buildIso,
  enToFaDigits,
  parseDateTime,
  toYmd,
  type TimeParts,
} from "../DatePicker/datePickerTime";
import {
  JALALI_MONTHS,
  WEEK_DAYS,
  jalaliMonthLength,
  jalaliToYmd,
  jalaliWeekDay,
  ymdToJalali,
  type JalaliDate,
} from "./jalali";

type IRulerDatePickerProps = DefaultFieldProps & {
  /** Gregorian `YYYY-MM-DD`, or a full ISO datetime with `withTime`. */
  value?: string;
  onChange: (value?: string) => void;
  /** Adds hour and minute rulers; value becomes a full ISO datetime. */
  withTime?: boolean;
  /** Step of the minute ruler, in minutes. */
  minuteStep?: number;
  /** First and last Jalali years on the year ruler. */
  yearMin?: number;
  yearMax?: number;
  portal?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
};

/** Day may run past the month's end while a month or year ruler is turning; it is cut when the drag ends. */
type Draft = JalaliDate & TimeParts;

const DEFAULT_YEAR_MIN = 1300;
const DEFAULT_YEAR_MAX = 1500;

const RulerDatePicker: React.FC<IRulerDatePickerProps> = (props) => {
  const {
    withTime = false,
    minuteStep = MINUTE_STEP,
    yearMin = DEFAULT_YEAR_MIN,
    yearMax = DEFAULT_YEAR_MAX,
  } = props;
  const triggerRef = useRef<HTMLDivElement>(null);
  const usePortal = props.portal ?? true;
  const disabled = props.state === "disabled" || props.isDisabled === true;

  const overlayState = useOverlayTriggerState({});
  const { overlayProps: triggerOverlayProps } = useOverlayTrigger(
    { type: "dialog" },
    overlayState,
    triggerRef,
  );

  const [draft, setDraft] = useState<Draft>(() =>
    toDraft(props.value, minuteStep, yearMin, yearMax),
  );
  const draftRef = useRef(draft);

  const emit = (next: Draft) => {
    const ymd = jalaliToYmd(clampDay(next));
    props.onChange(withTime ? buildIso(ymd, next) : ymd);
  };

  const update = (patch: Partial<Draft>) => {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
    emit(next);
  };

  /** After a month or year change, the day is cut to the month's length (31 Shahrivar -> 30 Mehr). */
  const settleDay = () => {
    const clamped = clampDay(draftRef.current);
    if (clamped.day === draftRef.current.day) return;
    draftRef.current = clamped;
    setDraft(clamped);
  };

  const displayValue = useMemo(
    () => formatDisplayValue(props.value, withTime),
    [props.value, withTime],
  );

  const togglePicker = () => {
    if (disabled) return;
    if (overlayState.isOpen) {
      overlayState.close();
      return;
    }
    const next = toDraft(props.value, minuteStep, yearMin, yearMax);
    draftRef.current = next;
    setDraft(next);
    overlayState.open();
  };

  const handleToday = () => {
    const today = ymdToJalali(toYmd(new Date()));
    update({ ...today, year: clamp(today.year, yearMin, yearMax) });
  };

  const handleConfirm = () => {
    emit(draftRef.current);
    overlayState.close();
  };

  return (
    <div className={cn("w-full", props.className)}>
      <FieldFrame
        label={props.label}
        Right={props.Right}
        Left={
          props.Left ?? (
            <IconCalendar
              className="text-font-neutral shrink-0 cursor-pointer"
              width={24}
              height={24}
            />
          )
        }
        state={props.state ?? (props.isDisabled ? "disabled" : "default")}
        size={props.size}
        groupOnClick={togglePicker}
        description={props.description}
        errorMessage={props.errorMessage}
        hasSub={props.hasSub}
        className="h-full"
        hasClear={props.hasClear}
        clearValue={props.clearValue}
        groupClassName={props.groupClassName}
        onLabelClick={togglePicker}
        hasStar={props.hasStar}
        starColor={props.starColor}
        ref={triggerRef}
      >
        <Input value={displayValue} placeholder={props.placeholder} readOnly />
      </FieldFrame>

      {overlayState.isOpen && (
        <RulerPopup
          {...triggerOverlayProps}
          state={overlayState}
          onDismiss={overlayState.close}
          triggerRef={triggerRef}
          portal={usePortal}
        >
          <RulerCard
            draft={draft}
            withTime={withTime}
            minuteStep={minuteStep}
            yearMin={yearMin}
            yearMax={yearMax}
            onChange={update}
            onSettle={settleDay}
          />
          <div className="ruler-dp-footer">
            <FooterButton className="text-primary-500" onClick={handleToday}>
              امروز
            </FooterButton>
            <FooterButton
              className="text-font-neutral"
              onClick={() => {
                props.onChange(undefined);
                overlayState.close();
              }}
            >
              پاک کردن
            </FooterButton>
            <Button
              size="md"
              className="ms-auto min-w-24"
              onPress={handleConfirm}
            >
              تأیید
            </Button>
          </div>
        </RulerPopup>
      )}
    </div>
  );
};

export default RulerDatePicker;

/* ----- The card: reels showing the date (and time), rulers to turn them ----- */

const DIGITS = "۰۱۲۳۴۵۶۷۸۹".split("");
/** A second ۰ after ۹, so 9 -> 10 rolls on instead of spinning back. */
const DIGITS_LOOP = [...DIGITS, "۰"];

const DAYS = range(1, 31);
const MONTHS = range(1, 12);
const HOURS = range(0, 23);

const RulerCard = ({
  draft,
  withTime,
  minuteStep,
  yearMin,
  yearMax,
  onChange,
  onSettle,
}: {
  draft: Draft;
  withTime: boolean;
  minuteStep: number;
  yearMin: number;
  yearMax: number;
  onChange: (patch: Partial<Draft>) => void;
  onSettle: VoidFunction;
}) => {
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const years = useMemo(() => range(yearMin, yearMax), [yearMin, yearMax]);
  const minutes = useMemo(
    () => range(0, 59).filter((m) => m % minuteStep === 0),
    [minuteStep],
  );

  const len = jalaliMonthLength(draft.year, draft.month);
  const dd = Math.min(draft.day, len);
  const weekDay = jalaliWeekDay({ ...draft, day: dd });

  const vars = {
    "--dpos": dd,
    "--dt": Math.floor(dd / 10),
    "--mpos": draft.month,
    "--ypos": draft.year,
    "--y1": Math.floor(draft.year / 1000),
    "--y2": Math.floor(draft.year / 100),
    "--y3": Math.floor(draft.year / 10),
    "--wdpos": weekDay,
    "--hpos": draft.hour,
    "--ht": Math.floor(draft.hour / 10),
    "--mipos": draft.minute,
    "--mit": Math.floor(draft.minute / 10),
  } as React.CSSProperties;

  const dragProps = { onDragChange: setDragging };

  return (
    <div
      className="ruler-dp-card"
      style={vars}
      data-ready={ready || undefined}
      data-dragging={dragging || undefined}
    >
      <p className="ruler-dp-meta" aria-hidden="true">
        <Reel className="ruler-dp-wd" items={WEEK_DAYS} />
        <span className="ruler-dp-number">
          <Reel className="ruler-dp-y1" items={DIGITS_LOOP} />
          <Reel className="ruler-dp-y2" items={DIGITS_LOOP} />
          <Reel className="ruler-dp-y3" items={DIGITS_LOOP} />
          <Reel className="ruler-dp-y4" items={DIGITS_LOOP} />
        </span>
      </p>
      <p className="ruler-dp-date" aria-hidden="true">
        <span className="ruler-dp-number">
          <Reel className="ruler-dp-dt" items={DIGITS.slice(0, 4)} />
          <Reel className="ruler-dp-du" items={DIGITS_LOOP} />
        </span>
        <Reel className="ruler-dp-mo" items={JALALI_MONTHS} />
      </p>

      <Ruler
        label="روز"
        values={DAYS}
        value={draft.day}
        index="calc(var(--dpos) - 1)"
        gap={36}
        limit={len}
        format={toFa}
        onChange={(day) => onChange({ day })}
        onSettle={onSettle}
        {...dragProps}
      />
      <Ruler
        label="ماه"
        values={MONTHS}
        value={draft.month}
        index="calc(var(--mpos) - 1)"
        gap={76}
        format={(m) => JALALI_MONTHS[m - 1]}
        onChange={(month) => onChange({ month })}
        onSettle={onSettle}
        {...dragProps}
      />
      <Ruler
        label="سال"
        values={years}
        value={draft.year}
        index={`calc(var(--ypos) - ${yearMin})`}
        gap={60}
        format={toFa}
        onChange={(year) => onChange({ year })}
        onSettle={onSettle}
        {...dragProps}
      />

      {withTime && (
        <div className="ruler-dp-time">
          <p className="ruler-dp-number ruler-dp-clock" aria-hidden="true">
            <Reel className="ruler-dp-ht" items={DIGITS.slice(0, 3)} />
            <Reel className="ruler-dp-hu" items={DIGITS_LOOP} />
            <span className="ruler-dp-colon">:</span>
            <Reel className="ruler-dp-mt" items={DIGITS.slice(0, 6)} />
            <Reel className="ruler-dp-mu" items={DIGITS_LOOP} />
          </p>
          <Ruler
            label="ساعت"
            values={HOURS}
            value={draft.hour}
            index="var(--hpos)"
            gap={40}
            format={(h) => toFa(h, 2)}
            onChange={(hour) => onChange({ hour })}
            {...dragProps}
          />
          <Ruler
            label="دقیقه"
            values={minutes}
            value={draft.minute}
            index={`calc(var(--mipos) / ${minuteStep})`}
            gap={40}
            format={(m) => toFa(m, 2)}
            onChange={(minute) => onChange({ minute })}
            {...dragProps}
          />
        </div>
      )}
    </div>
  );
};

const Reel = ({ items, className }: { items: string[]; className: string }) => (
  <span className={cn("ruler-dp-reel", className)}>
    <span className="ruler-dp-strip">
      {items.map((item, i) => (
        <i key={i}>{item}</i>
      ))}
    </span>
  </span>
);

/**
 * A ruler for evenly spaced values. Drag it sideways (one step per label), click a label,
 * or focus it and use the arrow keys (it holds a hidden range input).
 */
const Ruler = ({
  label,
  values,
  value,
  index,
  gap,
  limit,
  format,
  onChange,
  onSettle,
  onDragChange,
}: {
  label: string;
  values: number[];
  value: number;
  /** CSS expression for the eased position (0 = first value). */
  index: string;
  gap: number;
  /** Values above this are shaded. */
  limit?: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
  onSettle?: VoidFunction;
  onDragChange: (dragging: boolean) => void;
}) => {
  const min = values[0];
  const max = values[values.length - 1];
  const step = values.length > 1 ? values[1] - values[0] : 1;
  const drag = useRef<{ x: number; base: number; moved: boolean } | null>(null);

  const snap = (v: number) =>
    clamp(min + Math.round((v - min) / step) * step, min, max);

  const endDrag = () => {
    drag.current = null;
    onDragChange(false);
    onSettle?.();
  };

  return (
    <div
      className="ruler-dp-ruler"
      style={
        {
          "--index": index,
          "--gap": `${gap}px`,
          "--limit": limit,
        } as React.CSSProperties
      }
      data-limited={limit !== undefined || undefined}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, base: snap(value), moved: false };
        onDragChange(true);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        if (Math.abs(dx) > 3) drag.current.moved = true;
        const next = snap(drag.current.base + Math.round(dx / gap) * step);
        if (next !== value) onChange(next);
      }}
      onPointerUp={(e) => {
        if (drag.current && !drag.current.moved) {
          const hit = document
            .elementFromPoint(e.clientX, e.clientY)
            ?.closest<HTMLElement>("[data-value]");
          if (hit && e.currentTarget.contains(hit)) {
            onChange(Number(hit.dataset.value));
          }
        }
        endDrag();
      }}
      onPointerCancel={endDrag}
    >
      <input
        type="range"
        dir="rtl"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        onKeyDown={(e) => {
          const next = keyStep(e.key, value, step, min, max);
          if (next === undefined) return;
          e.preventDefault();
          if (next !== value) onChange(next);
        }}
        onKeyUp={onSettle}
      />
      <div className="ruler-dp-track" aria-hidden="true">
        {values.map((v) => (
          <span key={v} data-value={v}>
            {format(v)}
          </span>
        ))}
      </div>
    </div>
  );
};

const FooterButton = ({
  children,
  className,
  onClick,
}: {
  children: string;
  className?: string;
  onClick?: VoidFunction;
}) => (
  <button
    type="button"
    className={cn(
      "body-base rounded-8r px-8x py-4x hover:bg-surface-subtle cursor-pointer transition-colors select-none",
      className,
    )}
    onClick={onClick}
  >
    {children}
  </button>
);

/* ----- Helpers ----- */

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Later values sit to the left, so ArrowLeft steps forward; browsers disagree on this for RTL range inputs. */
const keyStep = (
  key: string,
  value: number,
  step: number,
  min: number,
  max: number,
) => {
  switch (key) {
    case "ArrowLeft":
    case "ArrowUp":
      return clamp(value + step, min, max);
    case "ArrowRight":
    case "ArrowDown":
      return clamp(value - step, min, max);
    case "Home":
      return min;
    case "End":
      return max;
  }
};

const toFa = (n: number, width = 1) =>
  enToFaDigits(String(n).padStart(width, "0"));

const clampDay = (d: Draft): Draft => ({
  ...d,
  day: Math.min(d.day, jalaliMonthLength(d.year, d.month)),
});

/** The value's day and time, or today and now (rounded up to the minute step) when empty. */
const toDraft = (
  value: string | undefined,
  minuteStep: number,
  yearMin: number,
  yearMax: number,
): Draft => {
  const parsed = parseDateTime(value);
  const date = ymdToJalali(parsed?.ymd ?? toYmd(new Date()));
  return {
    ...date,
    year: clamp(date.year, yearMin, yearMax),
    ...(parsed?.time ?? roundedNow(minuteStep)),
  };
};

const roundedNow = (step: number): TimeParts => {
  const now = new Date();
  const minute = Math.ceil(now.getMinutes() / step) * step;
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    minute,
  );
  return { hour: d.getHours(), minute: d.getMinutes() };
};

/** «۱۴۰۵/۰۸/۰۵» or «۱۴۰۵/۰۸/۰۵ - ۰۸:۳۰». */
const formatDisplayValue = (value: string | undefined, withTime: boolean) => {
  const parsed = parseDateTime(value);
  if (!parsed) return "";
  const { year, month, day } = ymdToJalali(parsed.ymd);
  const date = `${toFa(year)}/${toFa(month, 2)}/${toFa(day, 2)}`;
  if (!withTime || !parsed.time) return date;
  return `${date} - ${toFa(parsed.time.hour, 2)}:${toFa(parsed.time.minute, 2)}`;
};
