"use client";

import { useFocusRing, usePress } from "react-aria";
import { tv } from "tailwind-variants";

import type { IKpiCardProps, KpiCardColor } from "st/types/elementTypes";

import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";

const kpiCardVariants = tv({
  slots: {
    root: [
      "group",
      "p-16x",
      "flex",
      "flex-col",
      "items-center",
      "gap-8x",
      "rounded-12r",
      "transition-all",
      "duration-500",
      "ease-spring",
      "hover:scale-104",
      "hover:shadow-sm",
      "hover:backdrop-blur-sm",
    ],

    title: [
      "heading-6",
      "gap-8x",
      "flex",
      "w-full",
      "items-center",
      "transition-colors",
      "duration-300",
    ],

    value: [
      "heading-b5",
      "gap-8x",
      "flex",
      "w-full",
      "flex-row",
      "items-center",
    ],

    valueContent: [
      "gap-2x",
      "flex",
      "flex-row",
      "items-center",
      "text-font-defaultBlack",
    ],

    icon: ["flex", "shrink-0", "items-center", "justify-center"],
    description: ["caption-md", "text-font-success", "text-start", "w-full"],
  },

  variants: {
    variant: {
      default: {
        root: "border-0",
      },

      outlined: {
        root: "border bg-transparent",
      },

      shadow: {
        root: "border-0 shadow-sm hover:shadow-md",
      },
    },

    color: {
      white: {
        root: "bg-surface-defaultWhite",
        title: "text-font-neutral group-hover:text-font-brand",
      },

      primary: {
        root: "bg-surface-brandSubtle hover:bg-surface-brandMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      secondary: {
        root: "bg-surface-secondarySubtle hover:bg-surface-secondaryMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      accent: {
        root: "bg-surface-accentSubtle hover:bg-surface-accentMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      neutral: {
        root: "bg-surface-neutralSubtle hover:bg-surface-neutralMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      info: {
        root: "bg-surface-infoSubtle hover:bg-surface-infoMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      success: {
        root: "bg-surface-successSubtle hover:bg-surface-successMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      warning: {
        root: "bg-surface-warningSubtle hover:bg-surface-warningMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },

      error: {
        root: "bg-surface-errorSubtle hover:bg-surface-errorMuted",
        title: "text-font-neutral group-hover:text-font-default",
      },
    },

    interactive: {
      true: {
        root: "cursor-pointer",
      },

      false: {
        root: "cursor-default",
      },
    },

    pressed: {
      true: {},
      false: {},
    },
  },

  compoundVariants: [
    // ========================
    // WHITE
    // ========================

    {
      color: "white",
      variant: "outlined",
      class: {
        root: "border-border-subtle bg-surface-defaultWhite hover:border-border-brand",
        title: "group-hover:text-font-brand",
      },
    },

    {
      color: "white",
      interactive: true,
      class: {
        root: "hover:border-border-brand",
        title: "group-hover:text-font-brand",
      },
    },

    {
      color: "white",
      variant: "shadow",
      interactive: true,
      class: {
        root: "hover:shadow-md",
        title: "group-hover:text-font-brand",
      },
    },

    // ========================
    // PRIMARY
    // ========================

    {
      color: "primary",
      variant: "outlined",
      class: {
        root: "border-border-brandSubtle hover:border-border-brand",
      },
    },

    {
      color: "primary",
      interactive: true,
      class: {
        root: "hover:bg-surface-brandMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "primary",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-primary-500",
        title: "text-white",
      },
    },

    // ========================
    // SECONDARY
    // ========================

    {
      color: "secondary",
      variant: "outlined",
      class: {
        root: "border-border-secondarySubtle hover:border-border-secondary",
      },
    },

    {
      color: "secondary",
      interactive: true,
      class: {
        root: "hover:bg-surface-secondaryMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "secondary",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-secondary-500",
        title: "text-white",
      },
    },

    // ========================
    // ACCENT
    // ========================

    {
      color: "accent",
      variant: "outlined",
      class: {
        root: "border-border-accentSubtle hover:border-border-accent",
      },
    },

    {
      color: "accent",
      interactive: true,
      class: {
        root: "hover:bg-surface-accentMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "accent",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-accent-500",
        title: "text-white",
      },
    },

    // ========================
    // NEUTRAL
    // ========================

    {
      color: "neutral",
      variant: "outlined",
      class: {
        root: "border-border-neutralSubtle hover:border-border-neutral",
      },
    },

    {
      color: "neutral",
      interactive: true,
      class: {
        root: "hover:bg-surface-neutralMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "neutral",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-neutral-500",
        title: "text-white",
      },
    },

    // ========================
    // INFO
    // ========================

    {
      color: "info",
      variant: "outlined",
      class: {
        root: "border-border-infoSubtle hover:border-border-info",
      },
    },

    {
      color: "info",
      interactive: true,
      class: {
        root: "hover:bg-surface-infoMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "info",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-info-500",
        title: "text-white",
      },
    },

    // ========================
    // SUCCESS
    // ========================

    {
      color: "success",
      variant: "outlined",
      class: {
        root: "border-border-successSubtle hover:border-border-success",
      },
    },

    {
      color: "success",
      interactive: true,
      class: {
        root: "hover:bg-surface-successMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "success",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-success-500",
        title: "text-white",
      },
    },

    // ========================
    // WARNING
    // ========================

    {
      color: "warning",
      variant: "outlined",
      class: {
        root: "border-border-warningSubtle hover:border-border-warning",
      },
    },

    {
      color: "warning",
      interactive: true,
      class: {
        root: "hover:bg-surface-warningMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "warning",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-warning-500",
        title: "text-white",
      },
    },

    // ========================
    // ERROR
    // ========================

    {
      color: "error",
      variant: "outlined",
      class: {
        root: "border-border-errorSubtle hover:border-border-error",
      },
    },

    {
      color: "error",
      interactive: true,
      class: {
        root: "hover:bg-surface-errorMuted",
        title: "group-hover:text-font-default",
      },
    },

    {
      color: "error",
      interactive: true,
      pressed: true,
      class: {
        root: "bg-error-500",
        title: "text-white",
      },
    },

    // ========================
    // SHADOW
    // ========================

    {
      variant: "shadow",
      interactive: true,
      class: {
        root: "hover:shadow-md",
        title: "group-hover:text-font-brand",
      },
    },
  ],

  defaultVariants: {
    variant: "default",
    color: "primary",
    interactive: false,
    pressed: false,
  },
});

const kpiFocusOutline: Record<KpiCardColor, string> = {
  primary: "outline-primary-500",
  secondary: "outline-secondary-500",
  accent: "outline-accent-500",
  neutral: "outline-neutral-500",
  info: "outline-info-500",
  success: "outline-success-500",
  warning: "outline-warning-500",
  error: "outline-error-500",
  white: "outline-white",
};

const KpiCard = ({
  className,
  color = "primary",
  variant = "default",
  icon,
  iconLocation = "value",
  title,
  description,
  value,
  valueText,
  descriptionClassName,
  valueClassName,

  onPress,
}: IKpiCardProps) => {
  const isInteractive = !!onPress;

  const { pressProps, isPressed } = usePress({
    isDisabled: !isInteractive,
    onPress,
  });

  const { focusProps, isFocusVisible } = useFocusRing();

  const {
    root,
    title: titleClass,
    value: valueClass,
    valueContent,
    icon: iconClass,
    description: descriptionClass,
  } = kpiCardVariants({
    color,
    variant,
    interactive: isInteractive,
    pressed: isPressed,
  });

  return (
    <div
      aria-label={`${title}: ${value ?? ""} ${valueText ?? ""}`}
      {...(isInteractive ? pressProps : {})}
      {...(isInteractive ? focusProps : {})}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      className={cn(
        root(),

        isFocusVisible && isInteractive
          ? cn(
              "outline-2",
              "outline-offset-2",
              "outline-solid",
              kpiFocusOutline[color],
            )
          : "outline-none",

        className,
      )}
    >
      {/* Title */}
      <div className={titleClass()}>
        {icon && iconLocation === "title" && (
          <span className={iconClass()}>{icon}</span>
        )}

        <span>{title}</span>
      </div>

      {/* Value */}
      <div className={valueClass()}>
        <div className={cn(valueContent(), valueClassName)}>
          {icon && iconLocation === "value" && (
            <span className={iconClass()}>{icon}</span>
          )}

          {value !== undefined && value !== null ? (
            <span>
              {typeof value === "number" ? formatNumber(value) : value}
            </span>
          ) : !valueText ? (
            <span>---</span>
          ) : null}

          {valueText && <span>{valueText}</span>}
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className={cn(descriptionClass(), descriptionClassName)}>
          {description}
        </p>
      )}
    </div>
  );
};

export default KpiCard;
