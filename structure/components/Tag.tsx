"use client";

import { ToggleButton } from "react-aria-components";
import { tv } from "tailwind-variants";
import { TagProps } from "st/types/elementTypes";
import { cn } from "st/utils/utils";

const tagStyle = tv({
  base: "p-8x inline-flex items-center justify-center gap-4x rounded-8r body-base leading-none w-fit cursor-pointer select-none outline-none transition-all duration-100 focus-visible:ring-2 focus-visible:ring-border-brand pressed:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 appearance-none [-webkit-tap-highlight-color:transparent]",
  variants: {
    selected: {
      true: "",
      false: " border border-surface-defaultWhite",
    },
    color: {
      primary: "",
      secondary: "",
      accent: "",
      neutral: "",
      info: "",
      success: "",
      warning: "",
      error: "",
    },
    variant: {
      fill: "",
      outline: "",
    },
    shape: {
      rounded: "rounded-full",
      default: "rounded-6r",
    },
    size: {
      sm: "py-4x px-8x max-h-7",
      md: "p-8x h-[38px]",
      lg: "p-8x h-[42px]",
    },
  },
  compoundVariants: [

    {
      selected: false,
      color: "primary",
      variant: "fill",
      className:
        "bg-surface-brandSubtle text-font-brand hover:bg-surface-brandMuted hover:text-font-brand",
    },
    {
      selected: true,
      color: "primary",
      variant: "fill",
      className:
        "bg-surface-brandMuted text-font-brand border border-border-brand",
    },
    {
      selected: false,
      color: "primary",
      variant: "outline",
      className:
        "bg-surface-brandSubtle border-border-brand text-font-brand hover:text-font-brand hover:border-border-brand",
    },
    {
      selected: true,
      color: "primary",
      variant: "outline",
      className:
        "bg-surface-brandMuted border-border-brand text-font-brand border",
    },

    {
      selected: false,
      color: "secondary",
      variant: "fill",
      className:
        "bg-surface-default text-font-default hover:bg-surface-secondaryMuted",
    },
    {
      selected: true,
      color: "secondary",
      variant: "fill",
      className:
        "bg-surface-secondaryMuted text-font-default border border-border-strong",
    },
    {
      selected: false,
      color: "secondary",
      variant: "outline",
      className:
        "bg-surface-secondarySubtle border-border-default text-secondary-400 hover:text-font-default hover:border-surface-strong",
    },
    {
      selected: true,
      color: "secondary",
      variant: "outline",
      className:
        "bg-surface-secondaryMuted border-border-strong text-font-default border",
    },
    {
      selected: false,
      color: "accent",
      variant: "fill",
      className:
        "bg-surface-accentSubtle text-font-accent hover:bg-surface-accentMuted hover:text-font-accent",
    },
    {
      selected: true,
      color: "accent",
      variant: "fill",
      className:
        "bg-surface-accentMuted text-font-accent border border-border-accent",
    },
    {
      selected: false,
      color: "accent",
      variant: "outline",
      className:
        "bg-surface-accentSubtle text-font-accent border border-border-accentSubtle hover:border-border-accent",
    },
    {
      selected: true,
      color: "accent",
      variant: "outline",
      className:
        "bg-surface-accentMuted text-font-accent border border-border-accent",
    },
    {
      selected: false,
      color: "neutral",
      variant: "fill",
      className:
        "bg-surface-default text-font-default hover:bg-surface-subtle ",
    },
    {
      selected: true,
      color: "neutral",
      variant: "fill",
      className:
        "bg-surface-subtle text-font-default border border-border-strong",
    },
    {
      selected: false,
      color: "neutral",
      variant: "outline",
      className:
        "bg-surface-default text-font-default border border-border-subtle hover:border-border-strong",
    },
    {
      selected: true,
      color: "neutral",
      variant: "outline",
      className:
        "bg-surface-subtle text-font-default border border-border-strong",
    },
    {
      selected: false,
      color: "info",
      variant: "fill",
      className:
        "bg-surface-infoSubtle text-font-info hover:bg-surface-infoMuted ",
    },
    {
      selected: true,
      color: "info",
      variant: "fill",
      className:
        "bg-surface-infoMuted text-font-info border border-border-info",
    },
    {
      selected: false,
      color: "info",
      variant: "outline",
      className:
        "bg-surface-infoSubtle text-info-300 border border-border-infoSubtle hover:border-border-info hover:text-font-info",
    },
    {
      selected: true,
      color: "info",
      variant: "outline",
      className:
        "bg-surface-infoMuted text-font-info border border-border-info",
    },
    {
      selected: false,
      color: "success",
      variant: "fill",
      className:
        "bg-surface-successSubtle text-font-success hover:bg-surface-successMuted",
    },
    {
      selected: true,
      color: "success",
      variant: "fill",
      className:
        "bg-surface-successSubtle text-font-success border border-border-success",
    },
    {
      selected: false,
      color: "success",
      variant: "outline",
      className:
        "bg-surface-successSubtle text-font-success border border-border-successSubtle hover:border-border-success",
    },
    {
      selected: true,
      color: "success",
      variant: "outline",
      className:
        "bg-surface-successMuted text-font-success border border-border-success",
    },
    {
      selected: false,
      color: "warning",
      variant: "fill",
      className:
        "bg-surface-warningSubtle text-font-warning hover:bg-surface-warningMuted",
    },
    {
      selected: true,
      color: "warning",
      variant: "fill",
      className:
        "bg-surface-warningMuted text-font-warning border border-border-warning",
    },
    {
      selected: false,
      color: "warning",
      variant: "outline",
      className:
        "bg-surface-warningSubtle text-font-warning border border-border-warningSubtle hover:border-border-warning",
    },
    {
      selected: true,
      color: "warning",
      variant: "outline",
      className:
        "bg-surface-warningMuted text-font-warning border border-border-warning",
    },
    {
      selected: false,
      color: "error",
      variant: "fill",
      className:
        "bg-surface-errorSubtle text-font-error hover:bg-surface-errorMuted",
    },
    {
      selected: true,
      color: "error",
      variant: "fill",
      className:
        "bg-surface-errorMuted text-font-error border border-border-error",
    },
    {
      selected: false,
      color: "error",
      variant: "outline",
      className:
        "bg-surface-errorSubtle border border-border-errorSubtle text-font-error hover:border-border-error",
    },
    {
      selected: true,
      color: "error",
      variant: "outline",
      className:
        "bg-surface-errorMuted text-font-error border border-border-error",
    },
  ],
  defaultVariants: {
    selected: false,
    color: "primary",
    size: "md",
    variant: "fill",
    shape: "default",
  },
});

const Tag: React.FC<TagProps> = ({
  children,
  selected,
  defaultSelected,
  onClick,
  onChange,
  isDisabled,
  className,
  color = "primary",
  size = "md",
  id,
  iconRight,
  iconLeft,
  variant,
  shape = "default",
}) => {
  return (
    <ToggleButton
      id={id}
      isSelected={selected}
      defaultSelected={defaultSelected}
      isDisabled={isDisabled}
      onChange={onChange}
      onPress={onClick}
      className={({ isSelected }) =>
        cn(tagStyle({ selected: isSelected, color, size, variant, shape }), className)
      }
    >
      {iconRight && (
        <span className="inline-flex shrink-0 items-center justify-center">
          {iconRight}
        </span>
      )}
      {children}
      {iconLeft && (
        <span className="inline-flex shrink-0 items-center justify-center">
          {iconLeft}
        </span>
      )}
    </ToggleButton>
  );
};

export default Tag;
