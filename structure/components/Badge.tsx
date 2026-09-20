import React, { PropsWithChildren } from "react";
import { tv } from "tailwind-variants";

export type IBadgeColor =
  | "accent"
  | "primary"
  | "secondary"
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "error";

interface IBadgeProps extends PropsWithChildren {
  className?: string;
  variant?: "outlined" | "filled";
  color?: IBadgeColor;
  size?: "sm" | "md" | "lg";
  shape?: "rounded" | "default";
  onClick?: VoidFunction;
}

const BadgeStyle = tv({
  base: "transition-all duration-100 w-fit cursor-default select-none text-center",
  variants: {
    variant: {
      outlined: "border",
      filled: "",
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
    shape: {
      rounded: "rounded-full",
      default: "rounded-6r",
    },
    size: {
      sm: "py-4x px-8x caption-md",
      md: "p-8x body-base",
      lg: "p-12x body-base",
    },
  },
  compoundVariants: [
    {
      variant: "outlined",
      color: "primary",
      className:
        "text-font-brand bg-surface-brandSubtle border-border-brand hover:bg-background-primaryDark",
    },
    {
      variant: "outlined",
      color: "secondary",
      className:
        "text-font-secondary bg-surface-secondarySubtle border-border-secondary",
    },
    {
      variant: "outlined",
      color: "accent",
      className:
        "text-font-accent bg-surface-accentSubtle border-border-accentSubtle",
    },
    {
      variant: "outlined",
      color: "neutral",
      className:
        "text-font-neutral bg-surface-subtle border-border-strong",
    },
    {
      variant: "outlined",
      color: "info",
      className:
        "text-font-info bg-surface-infoSubtle border-border-infoSubtle",
    },
    {
      variant: "outlined",
      color: "success",
      className:
        "text-font-success bg-surface-successSubtle border-border-successSubtle",
    },
    {
      variant: "outlined",
      color: "warning",
      className:
        "text-font-warning bg-surface-warningSubtle border-border-warningSubtle",
    },
    {
      variant: "outlined",
      color: "error",
      className:
        "text-font-error bg-surface-errorSubtle border-border-errorSubtle",
    },
    {
      variant: "filled",
      color: "primary",
      className:
        "text-font-brand bg-surface-brandSubtle",
    },
    {
      variant: "filled",
      color: "secondary",
      className:
        "text-font-secondary bg-surface-secondarySubtle",
    },
    {
      variant: "filled",
      color: "accent",
      className:
        "text-font-accent bg-surface-accentSubtle",
    },
    {
      variant: "filled",
      color: "neutral",
      className:
        "text-font-neutral bg-surface-subtle",
    },
    {
      variant: "filled",
      color: "info",
      className:
        "text-font-info bg-surface-infoSubtle",
    },
    {
      variant: "filled",
      color: "success",
      className:
        "text-font-success bg-surface-successSubtle",
    },
    {
      variant: "filled",
      color: "warning",
      className:
        "text-font-warning bg-surface-warningSubtle",
    },
    {
      variant: "filled",
      color: "error",
      className:
        "text-font-error bg-surface-errorSubtle",
    },
  ],
  defaultVariants: {
    size: "md",
    variant: "outlined",
    color: "primary",
    shape: "default",
  },
});
const Badge: React.FC<IBadgeProps> = ({
  children,
  className,
  variant,
  size,
  color,
  onClick,
  shape,
}) => {
  return (
    <div className={BadgeStyle({ variant, className, size, color, shape })} onClick={onClick}>
      {children}
    </div>
  );
};

export default Badge;
