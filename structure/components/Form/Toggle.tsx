"use client";

import React from "react";
import { Label, Switch, SwitchProps, Text } from "react-aria-components";
import { cn } from "st/utils/utils";
import { DefaultFieldProps, FieldStateType } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

const wrapperVariants = tv({
  base: "flex flex-col gap-4x transition-all ease-in-out duration-400 ",
  variants: {
    state: {
      default: "",
      disabled: "opacity-50",
      error: "",
      success: "",
      withValue: "",
    },
  },
  defaultVariants: {
    state: "default",
  },
});

const trackVariants = tv({
  base: "relative h-6 w-11 border outline-none p-4x transition-all transition-colors ease-in-out duration-500 cursor-pointer",

  variants: {
    state: {
      default: "border-transparent",
      disabled: "border-border-subtle bg-surface-subtle pointer-events-none",
      error:
        "border-error-500 bg-surface-errorSubtle data-[selected=true]:border-error-500 data-[selected=true]:bg-error-500",
      success:
        "border-success-500 bg-background-success data-[selected=true]:border-success-500",
      withValue: "border-border-subtle",
    },
    variant: {
      fill: "",
      outline: "",
    },
    shape: {
      basic: "rounded-8r",
      rounded: "rounded-full",
    },
    isDisabled: {
      true: "pointer-events-none bg-neutral-500 opacity-20",
    },
    withText: {
      true: "w-[85px] data-[selected=true]:w-[70px]",
    },
  },
  compoundVariants: [
    // ---------- FILL ----------
    {
      variant: "fill",
      state: ["default", "withValue"],
      class:
        "bg-neutral-500 hover:bg-surface-defaultWhite hover:border-neutral-500 data-[selected=true]:border-success-500 data-[selected=true]:bg-success-500 data-[selected=true]:hover:bg-surface-successSubtle",
    },
    // ---------- OUTLINE ----------
    {
      variant: "outline",
      state: ["default", "withValue"],
      class:
        "bg-surface-defaultWhite border-border-subtle hover:border-border-default  data-[selected=true]:border-border-successSubtle data-[selected=true]:bg-transparent data-[selected=true]:hover:border-border-success",
    },
    {
      variant: "outline",
      state: ["error", "success"],
      class: "bg-transparent data-[selected=true]:bg-transparent",
    },
    {
      variant: "outline",
      state: "disabled",
      class: "bg-transparent",
    },
  ],
  defaultVariants: {
    state: "default",
    variant: "fill",
    shape: "basic",
    isDisabled: false,
  },
});

const thumbVariants = tv({
  base: "absolute top-1/2 ltr:left-0.5 rtl:right-0.5 h-4.5 w-4.5 -translate-y-1/2 bg-neutral-500 transition-[left,right,background-color] ease-in-out duration-[700ms] ltr:data-[selected=true]:left-[calc(100%-1.25rem)] rtl:data-[selected=true]:right-[calc(100%-1.25rem)]",
  variants: {
    shape: {
      basic: "rounded-6r",
      rounded: "rounded-full",
    },
    variant: {
      fill: "",
      outline: "",
    },
    state: {
      default: "",
      disabled: "",
      error: "",
      success: "",
      withValue: "",
    },
  },
  compoundVariants: [
    // ---------- FILL ----------
    // track پر شده (سبز)، thumb سفید
    {
      variant: "fill",
      state: ["default", "withValue", "success"],
      class: "bg-surface-defaultWhite  group-hover:bg-neutral-500 data-[selected=true]:bg-surface-defaultWhite data-[selected=true]:group-hover:bg-success-500",
    },
    // track پر شده (قرمز)، thumb سفید
    {
      variant: "fill",
      state: "error",
      class: "data-[selected=true]:bg-surface-defaultWhite",
    },
    {
      variant: "fill",
      state: "disabled",
      class: "bg-surface-defaultWhite",
    },

    // ---------- OUTLINE ----------
    // track شفاف، thumb رنگی
    {
      variant: "outline",
      state: ["default", "withValue", "success"],
      class: "data-[selected=true]:bg-success-500",
    },
    {
      variant: "outline",
      state: "error",
      class: "data-[selected=true]:bg-error-500",
    },
    {
      variant: "outline",
      state: "disabled",
      class: "data-[selected=true]:bg-neutral-500",
    },
  ],
  defaultVariants: {
    shape: "basic",
    variant: "fill",
    state: "default",
  },
});

interface IToggleProps
  extends
    Omit<SwitchProps, "className" | "children" | "onChange" | "value">,
    DefaultFieldProps {
  onChange?: (value: boolean) => void;
  value?: boolean | string;
  activeText?: string;
  inactiveText?: string;
  labelClassName?: string;
  shape?: "basic" | "rounded";
  variant?: "fill" | "outline";
  withText?: boolean;
}

const Toggle = ({
  label,
  description,
  errorMessage,
  className,
  isDisabled,
  state = isDisabled ? "disabled" : "default",
  hasSub = false,
  hasStar = false,
  onChange,
  value,
  activeText,
  inactiveText,
  labelClassName,
  shape = "basic",
  variant = "fill",
  withText,
  ...props
}: IToggleProps) => {
  const hasError = !!errorMessage;
  const currentState: FieldStateType = isDisabled
    ? "disabled"
    : hasError
      ? "error"
      : state;

  const isSelected = typeof value === "boolean" ? value : value === "true";

  const switchControl = (
    <Switch
      {...props}
      isSelected={isSelected}
      isDisabled={isDisabled}
      onChange={onChange}
      className="group relative h-fit! w-fit shrink-0"
    >
      {({ isSelected }) => (
        <div
          className={cn(
            trackVariants({
              state: currentState,
              isDisabled,
              shape,
              variant,
              withText,
            }),
          )}
          data-selected={isSelected}
        >
        {withText && (
          <span
            className={cn(
              "caption-sm absolute inset-x-0 inset-y-0 flex items-center whitespace-nowrap select-none transition-all ease-in-out duration-700",
              isSelected
                ? "pr-12x justify-start"
                : "pl-12x justify-end",
              variant === "fill"
                ? cn(
                    "text-surface-defaultWhite group-hover:text-font-default",
                    !isSelected && "group-hover:text-font-default",
                  )
                : "text-font-default",
            )}
          >
            {isSelected ? "فعال" : "غیر فعال"}
          </span>
        )}
          <span
            className={cn(
              thumbVariants({ shape, variant, state: currentState }),
            )}
            data-selected={isSelected}
          />
        </div>
      )}
    </Switch>
  );

  const currentText = isSelected ? activeText : inactiveText;

  return (
    <div
      className={cn(
        wrapperVariants({ state: currentState }),
        !label && "w-fit",
        className,
      )}
      dir="rtl"
    >
      {label ? (
        <div className="gap-8x flex w-full flex-row items-center justify-between">
          <Label
            className={cn(
              "heading-6 text-font-default w-fit select-none",
              labelClassName,
            )}
          >
            {label}
            {hasStar && <span className="text-font-accent">*</span>}
          </Label>
          <div className="flex flex-row items-center gap-8x">
            {currentText && (
              <p className="body-base text-font-default">{currentText}</p>
            )}
            {switchControl}
          </div>
        </div>
      ) : (
        <div className="flex flex-row items-center gap-8x">
          {currentText && (
            <span className="body-xs text-font-neutral">{currentText}</span>
          )}
          {switchControl}
        </div>
      )}

      {(hasSub || hasError || description) && (
        <div className="min-h-5">
          {hasError ? (
            <Text className="body-xs text-font-error">{errorMessage}</Text>
          ) : description ? (
            <Text className="body-xs text-font-neutralLight">
              {description}
            </Text>
          ) : (
            <div className="body-xs">&nbsp;</div>
          )}
        </div>
      )}
    </div>
  );
};

export default Toggle;