import React from "react";
import { CheckboxField, CheckboxButton } from "react-aria-components";
import FieldFrame from "./FieldFrame";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

export const checkBoxStyle = tv({
  base: "checkbox border rounded-6r animate-in transition-colors duration-150 shrink-0",
  variants: {
    state: {
      default:
        "border-border-subtle hover:border-border-strong! cursor-pointer hover:text-font-brand! bg-surface-defaultWhite",
      disabled:
        "opacity-50 cursor-no-drop pointer-events-none hover:border-border-subtle!",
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
  description?: string;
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
  const isSelected = !!value;
  const realSize = size === "lg" ? "lg" : "md";

  let realState: "default" | "withValue" | "disabled";

  if (isEffectivelyDisabled) {
    realState = "disabled";
  } else if (state === "withValue" || isSelected) {
    realState = "withValue";
  } else {
    realState = "default";
  }

  return (
    <CheckboxField
      className={cn("checkbox-aria w-fit", className)}
      isSelected={isSelected}
      onChange={onChange}
      isDisabled={isEffectivelyDisabled}
    >
      <FieldFrame
        groupOnClick={groupOnClick}
        groupClassName={cn(
          "border-none! p-0! h-auto! bg-transparent!",
          labelClassName,
        )}
        description={description}
        state={isEffectivelyDisabled ? "disabled" : state}
        errorMessage={showError && errorMessage}
        hasSub={hasSub}
      >
        <div>
          {hasTopSpace && <div className="body-base mb-4x">&nbsp;</div>}
          <CheckboxButton className="gap-8x relative flex h-full items-start outline-none">
            {({ isSelected: selected, isFocusVisible }) => (
              <>
                <div
                  className={cn(
                    checkBoxStyle({
                      state: realState,
                      size: realSize,
                      value: selected,
                      admin,
                    }),
                    isFocusVisible && "shadow-focus",
                  )}
                />
                <div className="gap-2x flex flex-col">
                  <span
                    className={cn(
                      "animate-in checkbox-label hover:text-font-brand! text-font-default duration-300",
                      !isEffectivelyDisabled && "cursor-pointer",
                    )}
                    data-hasvalue={selected}
                  >
                    {label}
                  </span>
                  {description ? (
                    <span
                      className={cn(
                        "animate-in text-font-neutral hover:text-font-brand! duration-300",
                        !isEffectivelyDisabled && "cursor-pointer",
                      )}
                      data-hasvalue={selected}
                    >
                      {description}
                    </span>
                  ) : null}
                </div>
              </>
            )}
          </CheckboxButton>
        </div>
      </FieldFrame>
    </CheckboxField>
  );
};

export default Checkbox;
