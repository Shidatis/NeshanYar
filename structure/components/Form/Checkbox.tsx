import React from "react";
import { Checkbox as CheckboxAria } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

export const checkBoxStyle = tv({
  base: "checkbox border rounded-8r animate-in duration-150 shrink-0",
  variants: {
    state: {
      default:
        "border-border-subtle hover:border-border-strong! cursor-pointer hover:text-font-brand!",
      disabled: "opacity-50 cursor-no-drop pointer-events-none hover:border-border-subtle!",
      withValue: "border-border-brand! cursor-pointer",
    },
    size: {
      md: "w-[24px] h-[24px]",
      lg: "w-7 h-7",
    },
    value: {
      true: "",
      false: "",
    },
    admin: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      state: "withValue",
      admin: false,
      className: "bg-primary-500",
    },
    {
      state: "withValue",
      admin: true,
      className: "bg-adminP-500",
    },
    {
      value: true,
      state: "disabled",
      admin: false,
      className: "bg-primary-500",
    },
    {
      value: true,
      state: "disabled",
      admin: true,
      className: "bg-adminP-500",
    },
  ],
  defaultVariants: {
    state: "default",
    size: "md",
    admin: false,
  },
});

interface ICheckbox extends DefaultFieldProps {
  value?: boolean;
  onChange: (value: boolean) => void;
  hasTopSpace?: boolean;
  admin?: boolean;
  showError?: boolean;
  labelClassName?: string;
  description?:string;
}

const Checkbox: React.FC<ICheckbox> = ({
  isDisabled,
  label,
  value,
  onChange,
  state,
  admin = false,
  errorMessage,
  description,
  groupOnClick,
  className,
  hasSub = false,
  hasTopSpace = false,
  size,
  showError,
  labelClassName,
}) => {
  const isEffectivelyDisabled = !!(isDisabled || state === "disabled");

  let realState: "default" | "withValue" | "disabled";

  if (isEffectivelyDisabled) {
    realState = "disabled";
  } else {
    switch (state) {
      case "withValue":
        realState = "withValue";
        break;
      default:
        realState = "default";
    }
  }

  const realSize = size === "lg" ? "lg" : "md";

  return (
    <CheckboxAria
      className={cn("checkbox-aria w-fit", className)}
      isDisabled={isEffectivelyDisabled}
      
    >
      <FieldFrame
        groupOnClick={groupOnClick}
        groupClassName={cn("border-none! p-0! h-auto! bg-transparent!", labelClassName)}
        description={description}
        state={isEffectivelyDisabled ? "disabled" : state}
        errorMessage={showError && errorMessage}
        hasSub={hasSub}
        // className={!isDisabled && "checkbox-aria--notDisabled"}
      >
        <div>
          {hasTopSpace && <div className="body-base mb-4x">&nbsp;</div>}
          <div className="flex h-full items-center gap-8x">
            <div
              className={checkBoxStyle({
                state: realState,
                size: realSize,
                value,
                admin,
              })}
              onClick={() => !isEffectivelyDisabled && onChange(!value)}
            />
            <div className="flex flex-col gap-2x">
            <span
              onClick={() => !isEffectivelyDisabled && onChange(!value)}
              className={cn(
                "animate-in checkbox-label duration-300 hover:text-font-brand!",
                !isEffectivelyDisabled && "cursor-pointer",
              )}
              data-hasvalue={value}
            >
              {label}
            </span>
            <span
              onClick={() => !isEffectivelyDisabled && onChange(!value)}
              className={cn(
                "animate-in text-font-neutral duration-300 hover:text-font-brand!",
                !isEffectivelyDisabled && "cursor-pointer",
              )}
              data-hasvalue={value}
            >
              {description}
            </span>
            </div>
          </div>
        </div>
      </FieldFrame>
    </CheckboxAria>
  );
};

export default Checkbox;
