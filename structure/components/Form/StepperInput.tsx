import React from "react";
import FieldFrame from "./FieldFrame";
import { Input } from "react-aria-components";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import Button from "../Button";
import { IconAdd, IconMinus } from "icons";

export interface INumberFieldProps extends DefaultFieldProps {
  value?: number | null;
  /** Display the supplied value even while focused (for live controls). */
  syncInputWithValue?: boolean;
  /** Keep a typing draft and commit it on blur or Enter. */
  commitOnBlur?: boolean;
  onChange: (value?: number | null) => void;
  onDecreaseAtMin?: () => void;

  min?: number;
  max?: number;

  /**
   * اگر مشخص نشود به صورت خودکار از روی تعداد اعشار مقدار فعلی محاسبه می‌شود.
   */
  step?: number;

  /**
   * اجازه ورود اعشار
   */
  allowDecimal?: boolean;

  /**
   * حداکثر تعداد اعشار
   */
  decimalScale?: number;

  placeholder?: string;
  isDisabled?: boolean;
  variant?: "default" | "rounded";
}

const formatValue = (value?: number | null) =>
  value != null ? String(value) : "";

const StepperInput: React.FC<INumberFieldProps> = ({
  value,
  syncInputWithValue = false,
  commitOnBlur = false,
  onChange,
  onDecreaseAtMin,
  isDisabled,
  className,
  label,
  placeholder,
  state,
  size,
  groupOnClick,
  description,
  errorMessage,
  hasSub,
  hasStar,
  groupClassName,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
  step,
  allowDecimal = false,
  decimalScale = 2,
  variant = "default",
}) => {
  const ariaLabel =
    (!!label && label.toString()) || placeholder || "stepperInput";

  const [text, setText] = React.useState(() => formatValue(value));
  const [isEditing, setIsEditing] = React.useState(false);
  const [prevValue, setPrevValue] = React.useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    if (!isEditing || syncInputWithValue) {
      setText(formatValue(value));
    }
  }

  const clamp = (num: number) => Math.min(Math.max(num, min), max);

  const getDecimalPlaces = (num: number) => {
    const str = num.toString();
    return str.includes(".") ? str.split(".")[1].length : 0;
  };

  const getCurrentNumber = () => {
    if (syncInputWithValue && !commitOnBlur) return value ?? min;
    const parsed = Number(text);
    if (text !== "" && text !== "." && !Number.isNaN(parsed)) {
      return parsed;
    }
    return value ?? min;
  };

  const getStep = () => {
    if (step != null) return step;

    if (!allowDecimal) return 1;

    const decimals = getDecimalPlaces(getCurrentNumber());

    return decimals === 0 ? 1 : Math.pow(10, -decimals);
  };

  const normalize = (num: number) => {
    if (!allowDecimal) return Math.round(num);

    return Number(num.toFixed(decimalScale));
  };

  const commitNumber = (num: number) => {
    const finalValue = normalize(clamp(num));
    setText(String(finalValue));

    if (finalValue !== value) {
      onChange(finalValue);
    }
  };

  const increaseValue = () => {
    commitNumber(getCurrentNumber() + getStep());
  };

  const decreaseValue = () => {
    const current = getCurrentNumber();
    if (current <= min && onDecreaseAtMin) {
      onDecreaseAtMin();
      return;
    }
    commitNumber(current - getStep());
  };

  const handleInput = (raw: string) => {
    const regex = allowDecimal
      ? new RegExp(`^\\d*(\\.\\d{0,${decimalScale}})?$`)
      : /^\d*$/;

    if (!regex.test(raw)) return;

    setIsEditing(true);
    setText(raw);

    if (raw === "" || raw === "." || raw.endsWith(".")) {
      return;
    }

    const num = Number(raw);

    if (!commitOnBlur && !Number.isNaN(num)) {
      const next = clamp(num);
      if (next !== value) {
        onChange(next);
      }
    }
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (syncInputWithValue && !commitOnBlur) return;

    if (text === "" || text === ".") {
      const fallback = value ?? min;
      setText(formatValue(fallback));
      if (fallback !== value) {
        onChange(fallback);
      }
      return;
    }

    const num = Number(text);

    if (Number.isNaN(num)) {
      setText(formatValue(value));
      return;
    }

    commitNumber(num);
  };

  return (
    <div
      className={cn("gap-4x flex w-full flex-col", className)}
      aria-label={ariaLabel}
    >
      <FieldFrame
        label={label}
        Right={
          <Button
            onPress={decreaseValue}
            iconOnly
            color="ghost"
            size="sm"
            isDisabled={isDisabled}
            shape={variant === "rounded" ? "rounded" : "default"}
          >
            <IconMinus width={16} height={16} />
          </Button>
        }
        Left={
          <Button
            onPress={increaseValue}
            iconOnly
            color="ghost"
            size="sm"
            isDisabled={isDisabled}
            shape={variant === "rounded" ? "rounded" : "default"}
          >
            <IconAdd width={16} height={16} />
          </Button>
        }
        state={state}
        size={size}
        groupOnClick={groupOnClick}
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        hasStar={hasStar}
        groupClassName={groupClassName}
      >
        <div className="flex h-full w-full items-center justify-center">
          <Input
            value={syncInputWithValue && !isEditing ? formatValue(value) : text}
            disabled={isDisabled}
            placeholder={placeholder}
            inputMode={allowDecimal ? "decimal" : "numeric"}
            className="react-aria-Input w-full text-center"
            onInput={(e) => handleInput((e.target as HTMLInputElement).value)}
            onFocus={() => setIsEditing(true)}
            onBlur={handleBlur}
            onKeyDown={(event) => {
              if (commitOnBlur && event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
          />
        </div>
      </FieldFrame>
    </div>
  );
};

export default StepperInput;
