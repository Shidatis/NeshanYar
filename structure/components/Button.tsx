"use client";
import { Children, isValidElement, type ReactNode } from "react";
import { Button as RACButton } from "react-aria-components";
import { cn, noOp } from "st/utils/utils";
import { IButtonProps } from "st/types/elementTypes";
import { tv } from "tailwind-variants";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import type { PlanFeatureKey } from "@/modules/dashboard/subscription/planAccess";

const buttonVariants = tv({
  base: "text-white body-base border border-transparent leading-none px-12x inline-flex flex-row items-center justify-center cursor-pointer relative overflow-hidden transition-[color,background-color,border-color,box-shadow,opacity] ease-in-out duration-150 motion-reduce:transition-none hover:shadow-sm appearance-none [-webkit-tap-highlight-color:transparent] whitespace-nowrap focus-ring ",
  variants: {
    variant: {
      default: "border-transparent pressed:shadow-focus ",
      outlined: " border pressed:shadow-none",
      admin: "lg:px-12x py-2.5",
    },
    size: {
      sm: "h-7",
      md: "h-9",
      lg: "h-10.5",
    },
    color: {
      primary: "",
      secondary: "",
      accent: "",
      ghost: "",
      info: "",
      success: "",
      warning: "",
      error: "",
      black: "",
    },
    shape: {
      rounded: "rounded-full",
      default: "rounded-8r",
    },
    isDisabled: {
      true: "opacity-30 pointer-events-none cursor-not-allowed",
    },
    planLocked: {
      true: "opacity-30 cursor-not-allowed",
    },
    isPending: {
      true: "opacity-80 pointer-events-none cursor-wait",
    },
  },
  compoundVariants: [
    {
      variant: "admin",
      shape: "default",
    },
    {
      variant: "default",
      color: "primary",
      className:
        "bg-primary-500 text-white hover:bg-primary-600 pressed:bg-primary-700 ",
    },
    {
      variant: "outlined",
      color: "primary",
      className:
        "bg-surface-brandSubtle border-border-brandSubtle text-font-brand hover:border-border-brand hover:bg-surface-brandMuted pressed:bg-primary-500 pressed:text-white pressed:border-0",
    },
    {
      variant: "admin",
      color: "primary",
      className:
        "bg-adminP-500 text-white hover:bg-adminP-400 pressed:bg-adminP-600",
    },

    {
      variant: "default",
      color: "secondary",
      className:
        "bg-secondary-500 text-font-inverse hover:bg-secondary-600 pressed:bg-secondary-800",
    },
    {
      variant: "outlined",
      color: "secondary",
      className:
        "bg-surface-secondarySubtle text-font-secondary border-border-secondarySubtle hover:border-border-secondary hover:bg-surface-secondaryMuted pressed:bg-secondary-500 pressed:text-white pressed:border-secondary-500",
    },
    {
      variant: "admin",
      color: "secondary",
      className:
        "bg-adminS-500 text-white hover:bg-adminS-400 pressed:bg-adminS-600",
    },

    {
      variant: "default",
      color: "accent",
      className:
        "bg-accent-500 text-font-inverse hover:bg-accent-600 pressed:bg-accent-700",
    },
    {
      variant: "outlined",
      color: "accent",
      className:
        "bg-surface-accentSubtle border-border-accentSubtle text-font-accent hover:bg-surface-accentMuted hover:border-border-accent pressed:bg-accent-500 pressed:text-white pressed:border-accent-500",
    },
    {
      variant: "admin",
      color: "accent",
      className:
        "bg-adminA-500 text-white hover:bg-adminA-400 pressed:bg-adminA-600",
    },

    {
      variant: "default",
      color: "ghost",
      className:
        "bg-surface-default text-font-default hover:border-border-subtle pressed:bg-surface-subtle",
    },
    {
      variant: "outlined",
      color: "ghost",
      className:
        "bg-surface-default text-font-default border-border-subtle hover:bg-surface-subtle hover:border-border-strong pressed:bg-surface-strong pressed:text-white pressed:border-0",
    },
    {
      variant: "admin",
      color: "ghost",
      className:
        "bg-surface-subtle text-font-neutral border hover:bg-surface-muted pressed:bg-surface-default0 pressed:text-white",
    },

    {
      variant: "default",
      color: "info",
      className:
        "bg-info-500 text-font-inverse hover:bg-info-600 pressed:bg-info-700",
    },
    {
      variant: "outlined",
      color: "info",
      className:
        "bg-surface-infoSubtle border-border-infoSubtle text-font-info hover:bg-surface-infoMuted hover:border-border-info pressed:bg-info-500 pressed:text-white pressed:border-info-500",
    },
    {
      variant: "admin",
      color: "info",
      className:
        "bg-surface-infoSubtle text-font-info border border-border-infoSubtle hover:bg-surface-infoMuted hover:border-border-info pressed:bg-info-500 pressed:text-white",
    },

    {
      variant: "default",
      color: "success",
      className:
        "bg-success-500 text-font-inverse hover:bg-success-600 pressed:bg-success-700",
    },
    {
      variant: "outlined",
      color: "success",
      className:
        "bg-surface-successSubtle border-border-successSubtle text-font-success hover:bg-surface-successMuted hover:border-border-success pressed:bg-success-500 pressed:text-white pressed:border-success-500",
    },
    {
      variant: "admin",
      color: "success",
      className:
        "bg-surface-successSubtle text-font-success border border-border-successSubtle hover:bg-surface-successMuted hover:border-border-success pressed:bg-success-500 pressed:text-white",
    },

    {
      variant: "default",
      color: "warning",
      className:
        "bg-warning-500 text-font-inverse hover:bg-warning-600 pressed:bg-warning-700",
    },
    {
      variant: "outlined",
      color: "warning",
      className:
        "bg-surface-warningSubtle border-border-warningSubtle text-font-warning hover:bg-surface-warningMuted hover:border-border-warning pressed:bg-warning-500 pressed:text-white pressed:border-warning-500",
    },
    {
      variant: "admin",
      color: "warning",
      className:
        "bg-surface-warningSubtle text-font-warning border border-border-warningSubtle hover:bg-surface-warningMuted hover:border-border-warning pressed:bg-warning-500 pressed:text-white",
    },

    {
      variant: "default",
      color: "error",
      className:
        "bg-error-500 text-font-inverse hover:bg-error-600 pressed:bg-error-700 ",
    },
    {
      variant: "outlined",
      color: "error",
      className:
        "bg-surface-errorSubtle border-border-errorSubtle text-font-error hover:bg-surface-errorMuted hover:border-border-error pressed:bg-error-500 pressed:text-white pressed:border-error-500",
    },
    {
      variant: "admin",
      color: "error",
      className:
        "bg-surface-errorSubtle text-font-error border border-border-error hover:bg-surface-errorMuted hover:border-border-errorSubtle pressed:bg-error-500 pressed:text-white",
    },
  ],
  defaultVariants: {
    variant: "default",
    color: "primary",
    shape: "default",
    size: "lg",
  },
});

const positionClasses = {
  center: "justify-center",
  start: "justify-start",
  end: "justify-end",
  between: "justify-between",
} as const;

type ButtonPosition = keyof typeof positionClasses;

const getSingleElementChild = (children: ReactNode) => {
  const items = Children.toArray(children).filter(Boolean);
  if (items.length !== 1 || !isValidElement(items[0])) return null;
  return items[0];
};

const Button = ({
  icon,
  iconLeft,
  iconRight,
  iconOnly,
  variant = "default",
  color = "primary",
  shape,
  isDisabled,
  planLocked,
  planFeature,
  id,
  onPress,
  className,
  type,
  size,
  ref,
  isPending,
  dataTestId,
  children,
  position = "center",
  ...rest
}: IButtonProps & { position?: ButtonPosition }) => {
  const notifyPlanLock = useNotifyPlanLock();
  const childIcon = getSingleElementChild(children);
  const iconContent = icon ?? iconRight ?? iconLeft ?? childIcon;
  const isIconOnlyButton =
    iconOnly ||
    Boolean(iconContent && !iconRight && !iconLeft && (!children || childIcon));
  const blockedByPlan = Boolean(planLocked);
  const pressDisabled = Boolean(isDisabled) && !blockedByPlan;
  const handlePress = !isPending
    ? (event: Parameters<NonNullable<IButtonProps["onPress"]>>[0]) => {
        if (blockedByPlan) {
          if (planFeature) notifyPlanLock?.(planFeature as PlanFeatureKey);
          return;
        }
        onPress?.(event);
      }
    : noOp;
  const resolvedType =
    !isPending && !blockedByPlan ? (type ?? "button") : "button";

  if (isIconOnlyButton && iconContent) {
    return (
      <RACButton
        className={cn(
          buttonVariants({
            variant,
            color,
            shape,
            isDisabled: pressDisabled,
            planLocked: blockedByPlan,
            isPending,
            size,
          }),
          " px-6x md:px-12x",
          className,
        )}
        onPress={handlePress}
        isDisabled={pressDisabled}
        type={resolvedType}
        id={id}
        data-testid={dataTestId}
        ref={ref}
        aria-disabled={blockedByPlan || undefined}
        {...rest}
      >
        {isPending && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton className="h-full w-full rounded" />
          </div>
        )}
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center",
            isPending && "opacity-70",
          )}
        >
          {iconContent}
        </span>
      </RACButton>
    );
  }

  return (
      <RACButton
      className={cn(
        buttonVariants({
          variant,
          color,
          shape,
          isDisabled: pressDisabled,
          planLocked: blockedByPlan,
          isPending,
          size,
        }),
        className,
      )}
      onPress={handlePress}
      isDisabled={pressDisabled}
      type={resolvedType}
      id={id}
      data-testid={dataTestId}
      ref={ref}
      aria-disabled={blockedByPlan || undefined}
      {...rest}
    >
      {isPending && (
        <div className="absolute inset-0 flex items-center justify-center ">
          <Skeleton className="h-full w-full rounded" />
        </div>
      )}
      <div
        className={cn(
          "gap-4x flex w-full items-center",
          isPending && "opacity-70",
        )}
      >
        <div
          className={cn(
            positionClasses[position],
            "gap-8x flex w-full flex-row items-center",
          )}
        >
          {iconRight}
          {children}
          {iconLeft}
        </div>
      </div>
    </RACButton>
  );
};

const Skeleton = ({ className }: { className?: string }) => (
  <div
    className={cn(
      "animate-[pulse_1.5s_ease-in-out_infinite] rounded",
      "bg-current/50",
      className,
    )}
  />
);
export default Button;
