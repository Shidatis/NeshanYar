import React from "react";
import FieldFrame from "./FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
import {
  TimeField as AriaTimeField,
  type TimeFieldProps as AriaTimeFieldProps,
  DateInput,
  DateSegment,
} from "react-aria-components/TimeField";

export interface IColorInputProps
  extends DefaultFieldProps, Omit<AriaTimeFieldProps<any>, "className"> {}

const TimeInput: React.FC<IColorInputProps> = ({
  isDisabled,
  placeholder,
  label,
  Right,
  Left,
  state = isDisabled ? "disabled" : "default",
  size,
  groupOnClick,
  description,
  errorMessage,
  value,
  onChange,
  className,
  hasSub,
  hasStar,
  starColor,
  hourCycle = 24,
  ...rest
}) => {
  const convertedState = state === "withValue" ? "default" : state;

  const ariaLabel =
    (!!label && label.toLocaleString()) || placeholder || "ariaInput";

  return (
    <AriaTimeField
      {...rest}
      hourCycle={hourCycle}
      isDisabled={isDisabled}
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={Left}
        state={convertedState}
        size={size}
        groupOnClick={groupOnClick}
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        groupOnMouseDownCapture={(e: any) => {
          if (e.target.tagName !== "INPUT") {
            e.preventDefault();
            const input = e.currentTarget.querySelector("input");
            input?.focus();
          }
        }}
        hasStar={hasStar}
        starColor={starColor}
        className={className}
      >
        <DateInput className='react-aria-Input h-full" inline h-9 min-w-[150px] cursor-text overflow-x-auto px-3 font-sans text-sm leading-8.5 whitespace-nowrap [scrollbar-width:none] disabled:cursor-default'>
          {(segment) => <DateSegment segment={segment} />}
        </DateInput>
        {/* <Input placeholder={placeholder} className="react-aria-Input h-full" /> */}
      </FieldFrame>
    </AriaTimeField>
  );
};

export default TimeInput;
