"use client";

import React from "react";
import { TextArea, TextField } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { DefaultFieldProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";

interface ITextAreaInputProps extends DefaultFieldProps {
  value?: string;
  onChange: (value?: string) => void;
  rows?: number;
  hasStar?: boolean;
  starColor?: "primary" | "accent" | "error" | "warning" | "info" | "success";
}

const TextAreaInput: React.FC<ITextAreaInputProps> = ({
  value,
  onChange,
  isDisabled,
  label,
  Right,
  state = isDisabled ? "disabled" : "default",
  // size = "md",
  description,
  errorMessage,
  className,
  groupClassName,
  hasSub,
  rows = 3,
  hasStar,
  starColor,
  ...rest
}) => {
  return (
    <TextField
      value={value ?? ""}
      onChange={onChange}
      isDisabled={isDisabled}
      className={cn("gap-4x flex w-full flex-col", className)}
    >
      <FieldFrame
        label={label}
        state={state}
        size="auto"
        description={description}
        errorMessage={errorMessage}
        hasSub={hasSub}
        Right={Right}
        groupOnMouseDownCapture={(e: any) => {
          if (e.target.tagName !== "TEXTAREA") {
            e.preventDefault();
            const textArea = e.currentTarget.querySelector("TEXTAREA");
            textArea?.focus();
          }
        }}
        hasStar={hasStar}
        starColor={starColor}
        groupClassName={groupClassName}
      >
        <TextArea
          rows={rows}
          className="
            leading-inherit
            min-h-0
            w-full
            resize-none
            bg-transparent
            py-0
            outline-none
          "
          maxLength={1000}
          {...rest}
        />
      </FieldFrame>
    </TextField>
  );
};

export default TextAreaInput;
