"use client";
import React from "react";
import {
  CheckboxGroup as AriaCheckboxGroup,
  Checkbox as AriaCheckbox,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type CheckboxProps,
} from "react-aria-components";

import { composeRenderProps } from "react-aria-components/composeRenderProps";
import FieldFrame from "../FieldFrame";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

// =========================
// STYLE
// =========================

const optionIndicatorStyle = tv({
  base: "checkbox shrink-0 border rounded-8r flex items-center justify-center transition duration-150",

  variants: {
    state: {
      default: "border-border-subtle cursor-pointer",
      error: "border-error-300 cursor-pointer hover:border-error-500",
      disabled: "opacity-50 cursor-not-allowed",
      withValue:
        "bg-background-primaryDark border-border-brand cursor-pointer",
    },
    size: {
      md: "h-[24px] w-[24px]",
      lg: "h-7 w-7",
    },
  },

  defaultVariants: {
    state: "default",
    size: "md",
  },
});

// =========================
// TYPES
// =========================

export type CheckboxGroupOption = {
  value: string;
  label: React.ReactNode;
  isDisabled?: boolean;
  [key: string]: any;
  description?: string;
};

export type ICheckboxGroupProps = Omit<AriaCheckboxGroupProps, "children"> &
  DefaultFieldProps & {
    options: CheckboxGroupOption[];
  };

// =========================
// OPTION COMPONENT
// =========================

function CheckboxOption(
  props: CheckboxProps & {
    label: React.ReactNode;
    indicatorSize: "md" | "lg";
    isError: boolean;
    description?: string;
  },
) {
  const {
    label,
    indicatorSize,
    isError,
    className,
    description,
    ...checkboxProps
  } = props;

  return (
    <AriaCheckbox
      {...checkboxProps}
      className={cn(
        "gap-8x flex cursor-pointer items-center outline-none [-webkit-tap-highlight-color:transparent]",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
    >
      {composeRenderProps(label, (node, { isSelected, isDisabled }) => {
        const state = isDisabled
          ? "disabled"
          : isSelected
            ? "withValue"
            : isError
              ? "error"
              : "default";

        const textClass = isError
          ? "text-error-400"
          : isSelected
            ? "text-font-default"
            : "text-font-default";

        return (
          <>
            {/* checkbox indicator */}
            <div
              className={optionIndicatorStyle({
                state,
                size: indicatorSize,
              })}
            >
              {/* {isSelected && <div className="h-2 w-2 rounded-sm bg-white" />} */}
            </div>

            <div className="gap-8x flex flex-col">
              <span className={cn("heading-6 transition", textClass)}>
                {node}
              </span>
              {description && (
                <span className={"body-base text-font-neutral"}>
                  {description}
                </span>
              )}
            </div>
          </>
        );
      })}
    </AriaCheckbox>
  );
}

// =========================
// MAIN GROUP
// =========================

const CheckboxGroup: React.FC<
  ICheckboxGroupProps & {
    orientation: "vertical" | "horizontal";
    CheckBoxWrapperClassName?: string;
    optionClassName?: string;
  }
> = ({
  options,
  label,
  Right,
  Left,
  description,
  errorMessage,
  state: stateProp,
  size,
  groupOnClick,
  groupOnMouseDownCapture,
  groupClassName,
  className,
  hasSub = false,
  hasStar,
  hasClear,
  isDisabled,
  orientation,
  value,
  CheckBoxWrapperClassName,
  optionClassName,
  fieldFrameClassName,
  ...ariaProps
}) => {
  const mergedDisabled = !!isDisabled || stateProp === "disabled";
  const indicatorSize = size === "lg" ? "lg" : "md";
  const isError = stateProp === "error" || !!errorMessage;

  return (
    <AriaCheckboxGroup
      value={value || []}
      isDisabled={mergedDisabled}
      className={cn("flex w-full flex-col", className)}
      {...ariaProps}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={Left}
        description={description}
        errorMessage={errorMessage}
        state={stateProp}
        size="auto"
        groupOnClick={groupOnClick}
        groupOnMouseDownCapture={groupOnMouseDownCapture}
        groupClassName={cn(
          "border-none! bg-transparent! p-0! h-auto!",
          groupClassName,
        )}
        hasSub={hasSub}
        hasStar={hasStar}
        hasClear={hasClear}
        fieldFrameClassName={fieldFrameClassName}
      >
        <div
          className={cn(
            "gap-8x flex",
            orientation === "horizontal" ? "flex-row flex-wrap" : "flex-col",
            CheckBoxWrapperClassName,
          )}
        >
          {options.map((opt) => (
            <CheckboxOption
              key={opt.value}
              value={opt.value}
              isDisabled={mergedDisabled || !!opt.isDisabled}
              label={opt.label}
              indicatorSize={indicatorSize}
              isError={isError}
              description={opt.description}
              id={opt.id}
              className={optionClassName}
            />
          ))}
        </div>
      </FieldFrame>
    </AriaCheckboxGroup>
  );
};

export default CheckboxGroup;
