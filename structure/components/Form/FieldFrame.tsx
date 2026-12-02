import React from "react";
import { Group, Label, Text } from "react-aria-components";
// import { IconClose } from "icons";
import { cn } from "st/utils/utils";
import { IFieldFrameProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";
import { IconClose } from "icons";

const InputStyle = tv({
  base: "w-full min-w-0 body-base border bg-surface-defaultWhite  hover:border-border-strong rounded-8r animate-in duration-300 transition-all flex justify-between items-center gap-2x p-8x ",
  variants: {
    state: {
      default:
        "border-border-subtle focus-within:border-border-brandSubtle text-font-default focus-within:text-font-brand focus-within:shadow-focus",
      disabled:
        "border-border-subtle text-font-neutral pointer-events-none hover:border-white",
      error: "border-error-500 text-font-error hover:border-error-700",
      success: "border-success-500 text-font-success hover:border-success-700",
      withValue:
        "border-border-strong focus-within:border-border-brandSubtle text-font-brand focus-within:text-font-brand",
    },
    size: {
      sm: "h-11",
      md: "h-13",
      lg: "h-14.5",
      auto: "h-auto",
    },
  },
  defaultVariants: {
    state: "default",
    size: "sm",
  },
});

const capStyle = tv({
  base: "field-frame-description body-base animate-in duration-300",
  variants: {
    state: {
      default: "text-font-neutral-light ",
      disabled: "text-font-neutral",
      withValue: "text-font-default",
      error: "text-font-error",
      success: "text-font-success ",
    },
  },
});

const FieldFrame = React.forwardRef<HTMLDivElement, IFieldFrameProps>(
  (
    {
      label,
      Right,
      Left,
      children,
      state,
      size,
      groupOnClick,
      groupClassName,
      errorMessage,
      hasSub = false,
      RenderGroup,
      className,
      groupOnMouseDownCapture,
      onLabelClick,
      description,
      labelProps,
      hasStar,
      starColor = "default",
      hasClear,
      clearValue,
      descriptionClassName,
      fieldFrameClassName,
      labelClassName,
    },
    ref,
  ) => {
    const hasError = !!errorMessage;
    const isDisabled = state === "disabled";

    const hasDescription = !!description && !hasError;

    const Wrapper = RenderGroup || Group;
    return (
      <div
        className={cn(
          "field-frame gap-8x flex w-full min-w-0 flex-col ",
          isDisabled ? "opacity-55!" : "",
          fieldFrameClassName,
          className,
        )}
      >
        {label && (
          <Label
            className={cn(
              "field-frame-label heading-b6 text-font-default w-fit select-none",
              labelClassName,
            )}
            {...labelProps}
            onClick={onLabelClick}
          >
            {label}
            {hasStar && (
              <span
                className={cn(
                  "text-font-AccentDark",
                  starColor === "primary"
                    ? "text-font-brand"
                    : starColor === "accent"
                      ? "text-font-accent"
                      : starColor === "error"
                        ? "text-font-error"
                        : starColor === "warning"
                          ? "text-font-warning"
                          : starColor === "info"
                            ? "text-font-info"
                            : starColor === "default"
                              ? "text-font-default"
                              : "text-font-success",
                )}
              >
                *
              </span>
            )}
          </Label>
        )}
        <Wrapper
          className={cn(InputStyle({ state, size }), groupClassName)}
          onClick={groupOnClick}
          ref={ref}
          onMouseDownCapture={groupOnMouseDownCapture}
        >
          {Right}
          {children}
          <div className="gap-1x flex shrink-0 items-center">
            {hasClear && clearValue && state !== "disabled" && (
              <IconClose
                className="text-error-400 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  clearValue();
                }}
              />
            )}
            {Left}
          </div>
        </Wrapper>
        {(hasSub || hasError) && (
          <div className="min-h-5">
            {hasError ? (
              // Avoid RAC Text slot="errorMessage": Dialog (and some parents) only
              // expose "description", which throws Invalid slot in production.
              <p
                role="alert"
                className="field-frame-error caption-sm text-font-error!"
              >
                {errorMessage}
              </p>
            ) : hasDescription ? (
              <Text
                slot="description"
                className={cn(capStyle({ state }), descriptionClassName)}
              >
                {description}
              </Text>
            ) : (
              <div className="body-xs">&nbsp;</div>
            )}
          </div>
        )}
      </div>
    );
  },
);

FieldFrame.displayName = "FieldFrame";
export default FieldFrame;
