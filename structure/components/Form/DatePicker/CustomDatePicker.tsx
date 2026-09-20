import React, { useRef } from "react";
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import gregorian from "react-date-object/calendars/gregorian";
import FieldFrame from "../FieldFrame";
import "./datepicker.css";
import { Input } from "react-aria-components";
import { DefaultFieldProps } from "st/types/elementTypes";
import { IconCalendar } from "icons";
import { cn } from "st/utils/utils";

type SingleDate = string;
type RangeDate = [string] | [string, string];
type starProps = {
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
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
  starProps;

const CustomDatePicker: React.FC<ICustomDatePickerProps> = (props) => {
  const datePickerRef = useRef<any>(null);
  const isRange = props.isRange === true;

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
    }
    if (!isRange) datePickerRef.current?.closeCalendar();
  };

  const sharedProps = {
    calendar: persian,
    locale: persian_fa,
    format: "YYYY/MM/DD",
    disabled: props.isDisabled,
    className: "custom-calendar body-base p-4x",
    render: (value: string, openCalendar: () => void) => (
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
        groupOnClick={openCalendar}
        description={props.description}
        errorMessage={props.errorMessage}
        hasSub={props.hasSub}
        className={cn("h-full", props.className)}
        hasClear={props.hasClear}
        clearValue={props.clearValue}
        groupClassName={props.groupClassName}
        onLabelClick={openCalendar}
        hasStar={props.hasStar}
      >
        <Input
          value={ShowValue(value, isRange)}
          placeholder={props.placeholder}
          readOnly
        />
      </FieldFrame>
    ),
  };

  const footer = (
    <div className="mt-2x p-2x flex justify-between">
      <div className="gap-2x flex">
        <DateButton
          className="bg-primary-500 text-white"
          onClick={() => datePickerRef.current.closeCalendar()}
        >
          انتخاب
        </DateButton>
        <DateButton
          className="text-primary-500"
          onClick={() => {
            props.onChange(undefined);
            datePickerRef.current?.closeCalendar();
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

  if (isRange) {
    return (
      <DatePicker<false, true>
        ref={datePickerRef}
        range
        value={props.value ? stringToDateObjectRange(props.value) : undefined}
        onChange={(dates) => {
          if (!dates || dates.length === 0) {
            props.onChange(undefined);
            return;
          }

          const converted = dates.map((d) =>
            faToEnDigits(d.convert(gregorian).format("YYYY-MM-DD")),
          );

          // propagate single first value if only one selected
          if (converted.length === 1) {
            props.onChange([converted[0]]);
          } else if (converted.length === 2) {
            props.onChange([converted[0], converted[1]]);
          }
        }}
        {...sharedProps}
      >
        {footer}
      </DatePicker>
    );
  }

  return (
    <DatePicker<false, false>
      ref={datePickerRef}
      value={props.value ? stringToDateObjectSingle(props.value) : undefined}
      onChange={(date) => {
        if (!date) return props.onChange(undefined);
        props.onChange(dateObjectToGregorianString(date as DateObject));
      }}
      {...sharedProps}
    >
      {footer}
    </DatePicker>
  );
};

export default CustomDatePicker;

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

const ShowValue = (value: string, isRange?: boolean): string => {
  if (!value) return "";

  if (!isRange) return value;

  const parts = value.split("~").map((v) => v.trim());
  if (parts.length === 1) {
    return `از ${parts[0]}`;
  }

  if (parts.length === 2) {
    return `از ${parts[0]} تا ${parts[1]}`;
  }
};
