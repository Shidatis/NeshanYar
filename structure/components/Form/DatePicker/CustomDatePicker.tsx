import React, {
  useRef,
  useMemo,
  useLayoutEffect,
  useState,
  Fragment,
} from "react";
import { Calendar, DateObject } from "react-multi-date-picker";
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
import { IconCalendar } from "icons";
import { cn } from "st/utils/utils";

type SingleDate = string;
type RangeDate = [string] | [string, string];
type starProps = {
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
};

type PortalProps = {
  portal?: boolean;
};

type SingleProps = {
  isRange?: false;
  value?: SingleDate;
  onChange: (value?: SingleDate) => void;
};

type RangeProps = {
  isRange: true;
  value?: RangeDate;
  onChange: (value?: RangeDate) => void;
};

type ICustomDatePickerProps = DefaultFieldProps &
  (SingleProps | RangeProps) &
  starProps &
  PortalProps;

const CustomDatePicker: React.FC<ICustomDatePickerProps> = (props) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const isRange = props.isRange === true;
  const usePortal = props.portal ?? true;
  const disabled = props.state === "disabled" || props.isDisabled === true;

  const overlayState = useOverlayTriggerState({});
  const { overlayProps: triggerOverlayProps } = useOverlayTrigger(
    { type: "dialog" },
    overlayState,
    triggerRef,
  );

  const displayValue = useMemo(
    () => formatDisplayValue(props.value, isRange),
    [props.value, isRange],
  );

  const handleSelectToday = () => {
    const today = new DateObject({ calendar: persian, locale: persian_fa });
    const todayGregorian = faToEnDigits(
      today.convert(gregorian).format("YYYY-MM-DD"),
    );

    if (isRange) {
      let newValue: RangeDate = [todayGregorian];

      if (Array.isArray(props.value) && props.value.length === 1) {
        newValue =
          props.value[0] <= todayGregorian
            ? [props.value[0], todayGregorian]
            : [todayGregorian, props.value[0]];
      }

      props.onChange(newValue);
    } else {
      props.onChange(todayGregorian);
      overlayState.close();
    }
  };

  const footer = (
    <div className="mt-2x p-2x flex justify-between">
      <div className="gap-2x flex">
        <DateButton
          className="bg-primary-500 text-white"
          onClick={() => overlayState.close()}
        >
          انتخاب
        </DateButton>
        <DateButton
          className="text-primary-500"
          onClick={() => {
            props.onChange(undefined);
            overlayState.close();
          }}
        >
          انصراف
        </DateButton>
      </div>
      <DateButton className="text-primary-500" onClick={handleSelectToday}>
        امروز
      </DateButton>
    </div>
  );

  const calendarShared = {
    calendar: persian,
    locale: persian_fa,
    format: "YYYY/MM/DD",
    className: "custom-calendar body-base p-4x",
    disabled: props.isDisabled,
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
        groupOnClick={() => !disabled && overlayState.toggle()}
        description={props.description}
        errorMessage={props.errorMessage}
        hasSub={props.hasSub}
        className="h-full"
        hasClear={props.hasClear}
        clearValue={props.clearValue}
        groupClassName={props.groupClassName}
        onLabelClick={() => !disabled && overlayState.toggle()}
        hasStar={props.hasStar}
        ref={triggerRef}
      >
        <Input value={displayValue} placeholder={props.placeholder} readOnly />
      </FieldFrame>

      {overlayState.isOpen && (
        <DatePickerPopup
          {...triggerOverlayProps}
          state={overlayState}
          triggerRef={triggerRef}
          portal={usePortal}
        >
          {isRange ? (
            <Calendar
              range
              value={
                props.value ? stringToDateObjectRange(props.value) : undefined
              }
              onChange={(dates) => {
                if (!dates || dates.length === 0) {
                  props.onChange(undefined);
                  return;
                }

                const converted = dates.map((d) =>
                  faToEnDigits(d.convert(gregorian).format("YYYY-MM-DD")),
                );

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
                props.value ? stringToDateObjectSingle(props.value) : undefined
              }
              onChange={(date) => {
                if (!date) {
                  props.onChange(undefined);
                  return;
                }
                props.onChange(dateObjectToGregorianString(date as DateObject));
              }}
              {...calendarShared}
            >
              {footer}
            </Calendar>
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
  triggerRef,
  portal,
  children,
  ...overlayTriggerProps
}: {
  state: OverlayTriggerState;
  triggerRef: React.RefObject<HTMLDivElement | null>;
  portal: boolean;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [forceUpdate, setForceUpdate] = useState(0);

  const { overlayProps } = useOverlay(
    {
      isOpen: state.isOpen,
      onClose: state.close,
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
          "custom-datepicker-popover rounded-8r bg-surface-default z-[9999] origin-top border border-transparent shadow transition-opacity duration-150 ease-out",
          state.isOpen && isReady
            ? "opacity-100"
            : "pointer-events-none opacity-0",
        )}
      >
        {children}
      </div>
    </Container>
  );
}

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

const DateButton = ({
  children,
  className,
  onClick,
}: {
  children: string;
  className?: string;
  onClick?: VoidFunction;
}) => (
  <span
    className={cn(
      "body-base cursor-pointer rounded-sm px-2 py-1 select-none",
      className,
    )}
    onClick={onClick}
  >
    {children}
  </span>
);
