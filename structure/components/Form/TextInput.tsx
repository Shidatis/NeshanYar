import React, { InputHTMLAttributes } from "react";
import { Input, TextArea, TextField } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
import { p2e } from "st/utils/parser";
import { cn } from "st/utils/utils";

export interface ITextInputProps
  extends
    DefaultFieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "onChange"> {
  value?: string;
  onChange: (value?: string) => void;
  number?: boolean;
  isCoordinate?: boolean; // 👈 پراپ جدید برای مختصات
  hasSeparator?: boolean;
  hasDecimal?: boolean;
  decimalLength?: number;
  starColor?:
    "primary" | "accent" | "error" | "warning" | "info" | "success" | "default";
  /** وقتی ست شود، به‌جای input تک‌خطی از textarea چندخطی استفاده می‌شود */
  rows?: number;
}

const normalizeNumericInput = (value: string) => p2e(value).replace(/٫/g, ".");

export const formatNumberForDisplay = (val?: string | number) => {
  if (val === undefined || val === null || val === "") return "";
  const value = normalizeNumericInput(String(val));
  const dotIndex = value.indexOf(".");
  let intPart = dotIndex >= 0 ? value.slice(0, dotIndex) : value;
  let decPart = dotIndex >= 0 ? value.slice(dotIndex + 1) : "";

  intPart = intPart.replace(/\D+/g, "");
  decPart = decPart.replace(/\D+/g, "");

  const withDot =
    dotIndex >= 0
      ? decPart.length > 0
        ? `${intPart}.${decPart}`
        : `${intPart}.`
      : intPart;

  const [i, d] = withDot.split(".");
  const intWithCommas = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return d !== undefined
    ? `${intWithCommas}.${d}`
    : withDot.endsWith(".")
      ? withDot
      : intWithCommas;
};

const removeNonNumbers = (value: string) =>
  normalizeNumericInput(value).replace(/\D+/g, "");
export const clampDecimalLength = (n: number) => (n < 0 ? 0 : Math.floor(n));

export const formatDecimalInput = (value: string, decimals: number): string => {
  const maxDecimals = clampDecimalLength(decimals);
  let cleaned = normalizeNumericInput(value).replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) {
    cleaned = parts[0] + "." + parts.slice(1).join("").slice(0, maxDecimals);
  } else if (parts[1] && parts[1].length > maxDecimals) {
    cleaned = parts[0] + "." + parts[1].slice(0, maxDecimals);
  }
  return cleaned;
};

// 👈 تابع جدید: تمیزسازی ورودی مختصات
export const cleanCoordinateInput = (
  value: string,
  decimals: number = 3,
): string => {
  // فقط اعداد، نقطه و کاما را نگه دار
  const raw = normalizeNumericInput(value).replace(/[^\d.,]/g, "");
  const commaIndex = raw.indexOf(",");

  // اگر کاما وجود نداشت، مثل یک عدد معمولی رفتار کن
  if (commaIndex === -1) {
    return formatDecimalInput(raw, decimals);
  }

  // تقسیم به دو بخش در اولین کاما
  const first = raw.slice(0, commaIndex);
  // حذف کاماهای اضافی احتمالی در بخش دوم
  const second = raw.slice(commaIndex + 1).replace(/,/g, "");

  // فرمت جداگانه هر بخش
  return `${formatDecimalInput(first, decimals)},${formatDecimalInput(second, decimals)}`;
};

const TextInput: React.FC<ITextInputProps> = ({
  isDisabled,
  isReadOnly,
  placeholder,
  label,
  Right,
  Left,
  state = isDisabled ? "disabled" : "default",
  size,
  groupOnClick,
  description,
  descriptionClassName,
  errorMessage,
  value,
  onChange,
  className,
  hasSub,
  number,
  isCoordinate, // 👈 دریافت پراپ جدید
  hasSeparator = true,
  hasStar,
  starColor,
  hasDecimal,
  decimalLength = 3,
  groupClassName,
  rows,
  ...rest
}) => {
  const {
    onMouseDownCapture: onMouseDownCaptureProp,
    onClick: onClickProp,
    onFocus: onFocusProp,
    type,
    ...inputProps
  } = rest;

  const isMultiline = rows != null && rows > 0;
  const isNumberInput = Boolean(number) || type === "number";

  const handleChange = (val: string) => {
    // 👈 اولویت با مختصات است (چون ذاتاً عددی است)
    if (isCoordinate) {
      const clean = cleanCoordinateInput(val, decimalLength);
      if (clean === value) return;
      onChange(clean);
      return;
    }

    if (isNumberInput) {
      if (hasDecimal) {
        const clean = formatDecimalInput(val, decimalLength);
        if (clean === value) return;
        onChange(clean);
        return;
      } else {
        const cleanValue = removeNonNumbers(val);
        if (cleanValue === value) return;
        onChange(cleanValue);
        return;
      }
    }

    onChange(val);
  };

  // 👈 تابع نمایش با پشتیبانی از جداکننده هزارگان برای مختصات
  const getDisplayValue = () => {
    if (value === undefined || value === null || value === "") return "";

    if (isCoordinate && hasSeparator) {
      return value
        .split(",")
        .map((p) => formatNumberForDisplay(p))
        .join(",");
    }

    if (isNumberInput && hasSeparator) {
      return formatNumberForDisplay(value);
    }

    return value;
  };

  const fieldValue = getDisplayValue();
  const ariaLabel =
    (!!label && label.toLocaleString()) || placeholder || "textInput";
  const stopPropagation = (e: React.SyntheticEvent<HTMLElement>) => {
    e.stopPropagation();
  };

  return (
    <TextField
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      value={fieldValue}
      onChange={handleChange}
      className={cn("gap-4x flex w-full flex-col", className)}
      aria-label={ariaLabel}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={Left}
        state={state}
        size={isMultiline ? (size ?? "auto") : size}
        groupOnClick={groupOnClick}
        description={description}
        descriptionClassName={descriptionClassName}
        errorMessage={errorMessage}
        hasSub={hasSub}
        groupOnMouseDownCapture={(e: any) => {
          e.stopPropagation();
          if (
            e.target.tagName === "INPUT" ||
            e.target.tagName === "TEXTAREA" ||
            e.target.closest(
              "button, [role='button'], [aria-roledescription='upload']",
            )
          ) {
            return;
          }
          e.preventDefault();
          const field = e.currentTarget.querySelector(
            isMultiline ? "textarea" : "input",
          );
          field?.focus();
        }}
        hasStar={hasStar}
        starColor={starColor}
        groupClassName={groupClassName}
      >
        {isMultiline ? (
          <TextArea
            rows={rows}
            placeholder={placeholder}
            className="react-aria-Input leading-inherit min-h-0 w-full resize-none bg-transparent outline-none"
            {...(inputProps as any)}
            onMouseDownCapture={(e) => {
              stopPropagation(e);
              onMouseDownCaptureProp?.(e as any);
            }}
            onClick={(e) => {
              stopPropagation(e);
              onClickProp?.(e as any);
            }}
            onFocus={(e) => {
              stopPropagation(e);
              onFocusProp?.(e as any);
            }}
          />
        ) : (
          <Input
            placeholder={placeholder}
            className="react-aria-Input h-full w-full min-w-0"
            {...inputProps}
            type={isNumberInput ? "text" : (type ?? "text")}
            {...(isNumberInput
              ? {
                  inputMode: hasDecimal || isCoordinate ? "decimal" : "numeric",
                }
              : {})}
            onMouseDownCapture={(e) => {
              stopPropagation(e);
              onMouseDownCaptureProp?.(e);
            }}
            onClick={(e) => {
              stopPropagation(e);
              onClickProp?.(e);
            }}
            onFocus={(e) => {
              stopPropagation(e);
              onFocusProp?.(e);
            }}
          />
        )}
      </FieldFrame>
    </TextField>
  );
};

export default TextInput;
