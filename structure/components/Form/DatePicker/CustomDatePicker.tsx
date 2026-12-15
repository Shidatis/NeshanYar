import React, {
  useRef,
  useMemo,
  useLayoutEffect,
  useState,
  Fragment,
} from "react";
import { Calendar, DateObject, type HeaderItem } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import {
  Overlay,
  useOverlay,
  useOverlayPosition,
  useOverlayTrigger,
} from "react-aria";
import { useOverlayTriggerState } from "react-stately";
import { Input } from "react-aria-components";
import FieldFrame from "../FieldFrame";
import "./datepicker.css";
import { DefaultFieldProps } from "st/types/elementTypes";
import { IconAltArrowLeft, IconAltArrowRight, IconCalendar } from "icons";
import { cn } from "st/utils/utils";
import Button from "st/components/Button";
import TimePanel from "./TimePanel";
import {
  addSavedTime,
  buildIso,
  formatTimeFa,
  parseDateTime,
  roundedNow,
  timeToKey,
  toYmd,
  type TimeParts,
} from "./datePickerTime";

type SingleDate = string;
type RangeDate = [string] | [string, string];
type starProps = {
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
};

type PortalProps = {
  portal?: boolean;
};

type DateBoundProps = {
  minDate?: string;
  maxDate?: string;
};

type SingleProps = {
  isRange?: false;
  value?: SingleDate;
  onChange: (value?: SingleDate) => void;
  /** Adds the time panel; value becomes a full ISO datetime. */
  withTime?: boolean;
};

type RangeProps = {
  isRange: true;
  value?: RangeDate;
  onChange: (value?: RangeDate) => void;
  withTime?: never;
};

type ICustomDatePickerProps = DefaultFieldProps &
  (SingleProps | RangeProps) &
  starProps &
  PortalProps &
  DateBoundProps;

const CustomDatePicker: React.FC<ICustomDatePickerProps> = (props) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const isRange = props.isRange === true;
  const withTime = !isRange && props.withTime === true;
  const usePortal = props.portal ?? true;
  const disabled = props.state === "disabled" || props.isDisabled === true;

  const overlayState = useOverlayTriggerState({});
  const { overlayProps: triggerOverlayProps } = useOverlayTrigger(
    { type: "dialog" },
    overlayState,
    triggerRef,
  );

  // Time panel (withTime): the picked value wins; draftTime is used until a value exists.
  const [saveTime, setSaveTime] = useState(false);
  // withTime is a two-step popup: pick a day, then the time.
  const [step, setStep] = useState<"date" | "time">("date");
  const [draftTime, setDraftTime] = useState<TimeParts>(() => {
    const now = roundedNow();
    return { hour: now.getHours(), minute: now.getMinutes() };
  });
  const parsed = withTime
    ? parseDateTime(props.value as SingleDate | undefined)
    : undefined;
  const time = parsed?.time ?? draftTime;
  const pickedDateLabel = parsed
    ? (stringToDateObjectSingle(parsed.ymd)?.format("D MMMM YYYY") ?? "")
    : "";

  const displayValue = useMemo(
    () =>
      withTime
        ? formatDateTimeValue(props.value as SingleDate | undefined)
        : formatDisplayValue(props.value, isRange),
    [props.value, isRange, withTime],
  );

  /** «ذخیره زمان»: the confirmed time is saved when the picker closes. */
  const closeAndSave = () => {
    if (withTime && saveTime && parsed?.time) {
      addSavedTime(timeToKey(parsed.time));
    }
    overlayState.close();
  };

  const handleTimeChange = (next: TimeParts) => {
    setDraftTime(next);
    // A new time needs a fresh "save time" press, so the toggle resets.
    setSaveTime(false);
    (props.onChange as SingleProps["onChange"])(
      buildIso(parsed?.ymd ?? toYmd(new Date()), next),
    );
  };

  const handleSaveTimeChange = (value: boolean) => {
    setSaveTime(value);
    if (value && parsed?.time) addSavedTime(timeToKey(parsed.time));
  };

  const minDate = props.minDate
    ? normalizeGregorianDate(props.minDate)
    : undefined;
  const maxDate = props.maxDate
    ? normalizeGregorianDate(props.maxDate)
    : undefined;
  const minCalendarDate = toBoundDateObject(minDate);
  const maxCalendarDate = toBoundDateObject(maxDate);

  const isYmdInBounds = (ymd: string) =>
    (!minDate || ymd >= minDate) && (!maxDate || ymd <= maxDate);

  const handleSelectToday = () => {
    const today = new DateObject({ calendar: persian, locale: persian_fa });
    const todayGregorian = faToEnDigits(
      today.convert(gregorian).format("YYYY-MM-DD"),
    );
    if (!isYmdInBounds(todayGregorian)) return;

    if (isRange) {
      let newValue: RangeDate = [todayGregorian];

      if (Array.isArray(props.value) && props.value.length === 1) {
        newValue =
          props.value[0] <= todayGregorian
            ? [props.value[0], todayGregorian]
            : [todayGregorian, props.value[0]];
      }

      props.onChange(newValue);
    } else if (withTime) {
      props.onChange(buildIso(todayGregorian, time));
      setStep("time");
    } else {
      props.onChange(todayGregorian);
      overlayState.close();
    }
  };

  const footer = (
    <div className="mt-8x pt-10x border-border-subtle flex items-center justify-between border-t">
      <DateButton className="text-primary-500 font-medium" onClick={handleSelectToday}>
        امروز
      </DateButton>
      <DateButton
        className="text-font-neutral"
        onClick={() => {
          props.onChange(undefined);
          overlayState.close();
        }}
      >
        پاک کردن
      </DateButton>
    </div>
  );

  const calendarShared = {
    calendar: persian,
    locale: persian_fa,
    format: "YYYY/MM/DD",
    className: "custom-calendar body-base",
    disabled: props.isDisabled,
    shadow: false,
    showOtherDays: true,
    weekDays: WEEK_DAYS,
    headerOrder: HEADER_ORDER,
    monthYearSeparator: "/",
    renderButton: renderNavButton,
    ...(minCalendarDate ? { minDate: minCalendarDate } : {}),
    ...(maxCalendarDate ? { maxDate: maxCalendarDate } : {}),
  };

  const calendarCard = (
    <div className="rounded-16r bg-surface-defaultWhite p-14x">
      {isRange ? (
        <Calendar
          range
          value={props.value ? stringToDateObjectRange(props.value) : undefined}
          onChange={(dates) => {
            if (!dates || dates.length === 0) {
              props.onChange(undefined);
              return;
            }

            const converted = dates
              .map((d) =>
                faToEnDigits(d.convert(gregorian).format("YYYY-MM-DD")),
              )
              .filter(isYmdInBounds);

            if (converted.length === 0) return;
            if (converted.length === 1) {
              props.onChange([converted[0]]);
            } else if (converted.length === 2) {
              props.onChange([converted[0], converted[1]]);
            }
          }}
          {...calendarShared}
        >
          {footer}
        </Calendar>
      ) : (
        <Calendar
          value={
            withTime
              ? stringToDateObjectSingle(parsed?.ymd)
              : props.value
                ? stringToDateObjectSingle(props.value)
                : undefined
          }
          onChange={(date) => {
            if (!date) {
              props.onChange(undefined);
              return;
            }
            const ymd = dateObjectToGregorianString(date as DateObject);
            if (!ymd || !isYmdInBounds(ymd)) return;
            props.onChange(withTime ? buildIso(ymd, time) : ymd);
            if (withTime) setStep("time");
            else overlayState.close();
          }}
          {...calendarShared}
        >
          {footer}
        </Calendar>
      )}
    </div>
  );

  const togglePicker = () => {
    if (disabled) return;
    if (overlayState.isOpen) {
      closeAndSave();
    } else {
      setStep("date");
      overlayState.open();
    }
  };

  return (
    <div className={cn("custom-datepicker-container w-full", props.className)}>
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
        ref={triggerRef}
      >
        <Input value={displayValue} placeholder={props.placeholder} readOnly />
      </FieldFrame>

      {overlayState.isOpen && (
        <DatePickerPopup
          {...triggerOverlayProps}
          state={overlayState}
          onDismiss={closeAndSave}
          triggerRef={triggerRef}
          portal={usePortal}
        >
          {withTime ? (
            // Both steps share one grid cell, so the popup keeps the calendar's size.
            <div className="grid">
              <div
                className={cn(STEP_CLASS, step !== "date" && HIDDEN_STEP_CLASS)}
                aria-hidden={step !== "date"}
              >
                {calendarCard}
              </div>
              <div
                className={cn(
                  STEP_CLASS,
                  "rounded-16r bg-surface-defaultWhite p-14x gap-12x flex w-0 min-w-full flex-col",
                  step !== "time" && HIDDEN_STEP_CLASS,
                )}
                aria-hidden={step !== "time"}
              >
                <button
                  type="button"
                  onClick={() => setStep("date")}
                  aria-label={`بازگشت به تقویم (${pickedDateLabel})`}
                  className="gap-4x rounded-8r px-6x py-4x body-base text-font-default hover:bg-surface-subtle flex w-fit cursor-pointer items-center font-medium transition-colors"
                >
                  <IconAltArrowRight width={20} height={20} />
                  <span>{pickedDateLabel}</span>
                </button>
                <TimePanel
                  className="bg-transparent! p-0!"
                  time={time}
                  onTimeChange={handleTimeChange}
                  saveTime={saveTime}
                  onSaveTimeChange={handleSaveTimeChange}
                />
                <Button
                  size="md"
                  className="mt-auto w-full"
                  onPress={closeAndSave}
                >
                  تأیید
                </Button>
              </div>
            </div>
          ) : (
            calendarCard
          )}
        </DatePickerPopup>
      )}
    </div>
  );
};

export default CustomDatePicker;

type OverlayTriggerState = ReturnType<typeof useOverlayTriggerState>;

function DatePickerPopup({
  state,
  onDismiss,
  triggerRef,
  portal,
  children,
  ...overlayTriggerProps
}: {
  state: OverlayTriggerState;
  onDismiss: VoidFunction;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  portal: boolean;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [forceUpdate, setForceUpdate] = useState(0);

  const { overlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: onDismiss,
      isDismissable: true,
      shouldCloseOnBlur: false,
    },
    ref,
  );

  const { overlayProps: positionProps } = useOverlayPosition({
    targetRef: triggerRef,
    overlayRef: ref,
    isOpen: state.isOpen,
    placement: "bottom start",
    offset: 8,
    onClose: () => {},
  });

  useLayoutEffect(() => {
    if (!state.isOpen) return;
    const timer = setTimeout(() => {
      setForceUpdate((prev) => prev + 1);
    }, 0);
    return () => clearTimeout(timer);
  }, [state.isOpen]);

  const isReady = positionProps.style?.position !== "fixed";
  const Container = portal ? Overlay : Fragment;

  return (
    <Container>
      <div
        key={forceUpdate}
        {...overlayTriggerProps}
        {...overlayProps}
        {...positionProps}
        ref={ref}
        {...(portal ? { "data-react-aria-top-layer": true } : null)}
        style={{ ...positionProps.style }}
        onWheel={(e) => e.stopPropagation()}
        className={cn(
          "custom-datepicker-popover rounded-16r bg-surface-defaultWhite z-[9999] origin-top border border-border-subtle shadow-md transition-[opacity,transform] duration-150 ease-out select-none motion-reduce:transition-none",
          state.isOpen && isReady
            ? "opacity-100 scale-100"
            : "pointer-events-none opacity-0 scale-[0.98]",
        )}
      >
        {children}
      </div>
    </Container>
  );
}

const toBoundDateObject = (ymd?: string): DateObject | undefined => {
  if (!ymd) return undefined;
  return new DateObject({
    date: ymd,
    calendar: gregorian,
    format: "YYYY-MM-DD",
  }).convert(persian, persian_fa);
};

const stringToDateObjectSingle = (value?: string): DateObject | undefined => {
  if (!value) return undefined;
  return new DateObject({
    date: normalizeGregorianDate(value),
    calendar: gregorian,
    format: "YYYY-MM-DD",
  }).convert(persian, persian_fa);
};

const stringToDateObjectRange = (
  value?: RangeDate,
): DateObject[] | undefined => {
  if (!value) return undefined;
  return value.map((v) =>
    new DateObject({
      date: normalizeGregorianDate(v),
      calendar: gregorian,
      format: "YYYY-MM-DD",
    }).convert(persian, persian_fa),
  );
};

const dateObjectToGregorianString = (date?: DateObject | null) => {
  if (!date) return undefined;
  return faToEnDigits(date.convert(gregorian).format("YYYY-MM-DD"));
};

const faToEnDigits = (value: string) =>
  value.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d).toString());

const normalizeGregorianDate = (value: string) => value.split("T")[0];

const formatDisplayValue = (
  value: SingleDate | RangeDate | undefined,
  isRange: boolean,
): string => {
  if (!value) return "";

  if (!isRange) {
    return (
      stringToDateObjectSingle(value as SingleDate)?.format("YYYY/MM/DD") ?? ""
    );
  }

  const range = value as RangeDate;
  const parts = range
    .map((v) => stringToDateObjectSingle(v)?.format("YYYY/MM/DD") ?? "")
    .filter(Boolean);

  if (parts.length === 1) return `از ${parts[0]}`;
  if (parts.length === 2) return `از ${parts[0]} تا ${parts[1]}`;
  return "";
};

/** «۱۴۰۵/۰۷/۲۵ - ۸:۳۰ ق.ظ» (date only when the value has no time). */
const formatDateTimeValue = (value?: SingleDate): string => {
  const parsed = parseDateTime(value);
  if (!parsed) return "";
  const date = stringToDateObjectSingle(parsed.ymd)?.format("YYYY/MM/DD") ?? "";
  return parsed.time ? `${date} - ${formatTimeFa(parsed.time)}` : date;
};

// Title on the right, both month buttons grouped on the left (RTL).
const HEADER_ORDER: HeaderItem[] = [
  "MONTH_YEAR",
  "LEFT_BUTTON",
  "RIGHT_BUTTON",
];

const STEP_CLASS =
  "col-start-1 row-start-1 transition-[opacity,visibility] duration-150 motion-reduce:transition-none";
const HIDDEN_STEP_CLASS = "pointer-events-none invisible opacity-0";

/** Single-letter weekdays, Saturday first (persian calendar order). */
const WEEK_DAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

/** rmdp calls this with "left" (previous month) / "right" (next month). */
const renderNavButton = (
  direction: "left" | "right",
  handleClick: (e: React.MouseEvent) => void,
  isDisabled: boolean,
) => (
  <button
    type="button"
    onClick={handleClick}
    disabled={isDisabled}
    aria-label={direction === "left" ? "ماه قبل" : "ماه بعد"}
    className="rounded-8r bg-primary-500 text-font-inverse hover:bg-primary-600 active:bg-primary-700 flex size-8 shrink-0 cursor-pointer items-center justify-center shadow-xs transition-colors disabled:cursor-default disabled:opacity-40"
  >
    {direction === "left" ? (
      <IconAltArrowRight width={18} height={18} />
    ) : (
      <IconAltArrowLeft width={18} height={18} />
    )}
  </button>
);

const DateButton = ({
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
      "body-base rounded-8r px-8x py-4x hover:bg-surface-subtle active:bg-surface-muted cursor-pointer transition-colors select-none",
      className,
    )}
    onClick={onClick}
  >
    {children}
  </button>
);
