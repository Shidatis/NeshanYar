import React, { useEffect, useState } from "react";
import { Input, TextField } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { formatNumberForDisplay } from "./TextInput";
import { DefaultFieldProps } from "st/types/elementTypes";
import { p2e } from "st/utils/parser";
import { cn } from "st/utils/utils";

export interface INumberFieldProps extends DefaultFieldProps {
  value?: string | null;
  onChange: (value?: string | null) => void;
  min?: number;
  max?: number;
  step?: number;
  allowNegative?: boolean;
  decimalLength?: number;
  showStepper?: boolean;
  placeholder?: string;
  isDisabled?: boolean;
  hasSeparator?: boolean;
}

const toNumber = (v?: string | null) => {
  if (!v || v === "-" || v === "." || v === "-.") return NaN;
  return Number(v);
};

const clamp = (n: number, min?: number, max?: number) => {
  if (typeof min === "number") n = Math.max(min, n);
  if (typeof max === "number") n = Math.min(max, n);
  return n;
};

const sanitize = (
  value: string,
  allowNegative: boolean,
  decimalLength: number,
) => {
  const normalized = p2e(value).replace(/٫/g, ".");
  let v =
    decimalLength === 0
      ? normalized.replace(/[^\d-]/g, "")
      : normalized.replace(/[^\d.-]/g, "");

  if (allowNegative) {
    v = v.replace(/(?!^)-/g, "");
  } else {
    v = v.replace(/-/g, "");
  }

  if (decimalLength > 0) {
    const parts = v.split(".");
    if (parts.length > 2) {
      v = parts[0] + "." + parts.slice(1).join("");
    }

    const [i, d] = v.split(".");
    if (d !== undefined) {
      v = i + "." + d.slice(0, decimalLength);
    }
  }

  return v;
};

const isValidNumber = (v: string) => {
  return !(v === "" || v === "-" || v === "." || v === "-." || v.endsWith("."));
};

const normalizeOnBlur = (v: string) => {
  if (!v) return "";

  if (v === "-" || v === "." || v === "-.") return "";

  if (v.endsWith(".")) {
    return v.slice(0, -1);
  }

  return v;
};

const NumberInput: React.FC<INumberFieldProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  allowNegative = false,
  decimalLength = 0,
  showStepper = false,
  placeholder,
  label,
  Right,
  state,
  size,
  groupOnClick,
  description,
  errorMessage,
  className,
  hasSub,
  isDisabled,
  hasStar,
  hasClear,
  Left,
  hasSeparator = false,
}) => {
  const [internal, setInternal] = useState(value ?? "");

  useEffect(() => {
    const v = value ?? "";
    if (v !== internal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInternal(v);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const getDisplayValue = () => {
    if (!hasSeparator || !internal) return internal;
    const isNeg = internal.startsWith("-");
    const formatted = formatNumberForDisplay(
      isNeg ? internal.slice(1) : internal,
    );
    return isNeg ? `-${formatted}` : formatted;
  };

  const handleChange = (val: string) => {
    const clean = sanitize(val, allowNegative, decimalLength);

    if (clean === internal) return;

    setInternal(clean);

    if (clean === "") {
      if (value !== "" && value != null) onChange(null);
      return;
    }

    if (!isValidNumber(clean)) return;

    if (clean !== value) {
      onChange(clean);
    }
  };

  const handleBlur = () => {
    const normalized = normalizeOnBlur(internal);

    if (normalized === "") {
      if (internal !== "") setInternal("");
      if (value !== null) onChange(null);
      return;
    }

    if (normalized !== internal) {
      setInternal(normalized);
    }

    if (normalized !== value) {
      onChange(normalized);
    }
  };

  const current = toNumber(internal);

  const emitNumber = (n: number) => {
    const clamped = clamp(n, min, max);
    const final = String(clamped);

    if (final !== internal) setInternal(final);
    if (final !== value) onChange(final);
  };

  const stepUp = () => {
    const base = isNaN(current) ? 0 : current;
    const next = base + step;
    emitNumber(parseFloat(next.toFixed(decimalLength)));
  };

  const stepDown = () => {
    const base = isNaN(current) ? 0 : current;
    const next = base - step;
    emitNumber(parseFloat(next.toFixed(decimalLength)));
  };

  const ariaLabel =
    (!!label && label.toLocaleString()) || placeholder || "numberInput";

  return (
    <TextField
      value={getDisplayValue()}
      onChange={handleChange}
      onBlur={handleBlur}
      isDisabled={isDisabled}
      className={cn("gap-4x flex w-full flex-col", className)}
      aria-label={ariaLabel}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={
          showStepper ? (
            <div className="flex flex-col">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={stepUp}
                className="text-sm"
              >
                ▲
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={stepDown}
                className="text-sm"
              >
                ▼
              </button>
            </div>
          ) : (
            Left
          )
        }
        state={state}
        size={size}
        groupOnClick={groupOnClick}
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        hasStar={hasStar}
        hasClear={hasClear && !!internal}
        clearValue={() => {
          if (internal !== "") setInternal("");
          if (value !== null) onChange(null);
        }}
      >
        <div className="flex h-full w-full items-center gap-2">
          <Input
            placeholder={placeholder}
            className="react-aria-Input ltr w-fit text-end"
            inputMode={decimalLength > 0 ? "decimal" : "numeric"}
          />
        </div>
      </FieldFrame>
    </TextField>
  );
};

export default NumberInput;
