import React, { InputHTMLAttributes } from "react";
import { Input, TextField } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";
import {
  ColorField as AriaColorField,
  type ColorFieldProps as AriaColorFieldProps,
} from "react-aria-components/ColorField";

export interface IColorInputProps
  extends DefaultFieldProps, Omit<AriaColorFieldProps, "className"> {}

const ColorInput: React.FC<IColorInputProps> = ({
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
}) => {
  const convertedState = state === "withValue" ? "default" : state;

  const ariaLabel =
    (!!label && label.toLocaleString()) || placeholder || "ColorInput";

  return (
    <AriaColorField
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
        className={className}
      >
        <Input placeholder={placeholder} className="react-aria-Input h-full" />
      </FieldFrame>
    </AriaColorField>
  );
};

export default ColorInput;
