import React from "react";
import {
  RadioGroup as AriaRadioGroup,
  Radio as AriaRadio,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps,
} from "react-aria-components/RadioGroup";
import { composeRenderProps } from "react-aria-components/composeRenderProps";
import FieldFrame from "../FieldFrame";
import { cn } from "st/utils/utils";
import { DefaultFieldProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";

const optionIndicatorStyle = tv({
  base: "checkbox shrink-0 border rounded-8r hover:border-border-strong animate-in transition-colors duration-150",
  variants: {
    state: {
      default: "border-border-subtle cursor-pointer",
      error: "cursor-pointer border-error-300 hover:border-error-500",
      disabled: "opacity-50 cursor-no-drop",
      withValue: "bg-primary-500 border-transparent cursor-pointer",
    },
    size: {
      md: "h-[24px] w-[24px]",
      lg: "h-7 w-7",
    },
    selected: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    {
      selected: true,
      state: "disabled",
      className: "bg-primary-500",
    },
  ],
  defaultVariants: {
    state: "default",
    size: "md",
  },
});

export type RadioGroupOption = {
  value: string;
  label: React.ReactNode;
  isDisabled?: boolean;
};

export type IRadioGroupProps = Omit<AriaRadioGroupProps, "children"> &
  DefaultFieldProps & {
    options: RadioGroupOption[];
    radioClassName?: string;
    showError?: boolean;
  };

function RadioOption(
  props: RadioProps & {
    label: React.ReactNode;
    indicatorSize: "md" | "lg";
    isError: boolean;
    selectedValue?: string;
    onToggle?: (value: string) => void;
  },
) {
  const {
    label,
    indicatorSize,
    isError,
    className,
    selectedValue,
    onToggle,
    ...radioProps
  } = props;

  return (
    <AriaRadio
      {...radioProps}
      onPress={() => {
        if (radioProps.value === selectedValue) {
          onToggle(null);
        }
      }}
      className={cn(
        "gap-8x flex cursor-pointer items-center outline-none [-webkit-tap-highlight-color:transparent]",
        "data-disabled:cursor-no-drop data-disabled:opacity-50",
        className,
      )}
    >
      {composeRenderProps(label, (node, { isSelected, isDisabled, isFocusVisible }) => {
        const indicatorState = isDisabled
          ? "disabled"
          : isSelected
            ? "withValue"
            : isError
              ? "error"
              : "default";

        const labelTextClass = isError
          ? "text-error-400"
          : isSelected
            ? "text-font-default"
            : "text-font-neutral";

        return (
          <>
            <div
              className={cn(
                optionIndicatorStyle({
                  state: indicatorState,
                  size: indicatorSize,
                  selected: isSelected,
                }),
                isFocusVisible && "shadow-focus",
              )}
            />
            <span
              className={cn(
                "body-base animate-in duration-300 ",
                labelTextClass,
              )}
            >
              {node}
            </span>
          </>
        );
      })}
    </AriaRadio>
  );
}

const RadioGroup: React.FC<IRadioGroupProps> = ({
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
  placeholder,
  className,
  hasSub = false,
  hasStar,
  hasClear,
  isDisabled,
  fieldFrameClassName,
  orientation = "vertical",
  radioClassName,
  showError,
  ...ariaRadioGroupProps
}) => {
  void placeholder;

  const mergedDisabled = !!isDisabled || stateProp === "disabled";
  const indicatorSize = size === "lg" ? "lg" : "md";
  const isError = stateProp === "error" || !!errorMessage;

  return (
    <AriaRadioGroup
      {...ariaRadioGroupProps}
      isDisabled={mergedDisabled}
      orientation={orientation}
      className={cn("flex w-full flex-col", className)}
    >
      <FieldFrame
        label={label}
        Right={Right}
        Left={Left}
        description={description}
        errorMessage={showError && errorMessage}
        state={stateProp}
        size="auto"
        groupOnClick={groupOnClick}
        groupOnMouseDownCapture={groupOnMouseDownCapture}
        groupClassName={cn(
          "border-none! h-auto! bg-transparent! p-0!",
          groupClassName,
        )}
        hasSub={hasSub}
        hasStar={hasStar}
        hasClear={hasClear}
        fieldFrameClassName={fieldFrameClassName}
      >
        <div
          className={cn(
            "w-full gap-8x",
            orientation === "horizontal"
              ? "flex flex-row flex-wrap"
              : "flex flex-col",
            radioClassName,
          )}
        >
          {options.map((opt) => (
            <RadioOption
              key={opt.value}
              value={opt.value}
              isDisabled={mergedDisabled || !!opt.isDisabled}
              label={opt.label}
              indicatorSize={indicatorSize}
              isError={isError}
              selectedValue={ariaRadioGroupProps.value}
              onToggle={ariaRadioGroupProps.onChange}
            />
          ))}
        </div>
      </FieldFrame>
    </AriaRadioGroup>
  );
};

export default RadioGroup;
