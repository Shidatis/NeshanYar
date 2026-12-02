import { IconCheck } from "icons";
import { tv } from "tailwind-variants";

type StepperCounterProps = {
  currentStep: number;
  variant: "outlined" | "flat" | "shadow";
  shape: "rounded" | "sharp" | "full";
  status: "active" | "completed" | "pending";
};
const counterStyle = tv({
  base: "flex size-[42px] flex-row items-center justify-center p-8x body-base",
  variants: {
    variant: {
      outlined: "border",
      flat: "border border-transparent",
      shadow: "shadow-xs hover:shadow-sm",
    },
    shape: {
      rounded: "rounded-12r",
      sharp: "rounded-0r",
      full: "rounded-full",
    },
    status: {
      active: "",
      completed: "",
      pending: "",
    },
  },
  compoundVariants: [
    // pending
    {
      variant: "outlined",
      status: "pending",
      class:
        "bg-surface-default border-border-default text-font-neutral hover:border-border-brandSubtle",
    },
    {
      variant: "flat",
      status: "pending",
      class: "bg-surface-default text-font-neutral",
    },
    {
      variant: "shadow",
      status: "pending",
      class: "bg-surface-default text-font-neutral",
    },
    // active
    {
      variant: "outlined",
      status: "active",
      class: "bg-primary-500 border-primary-500 text-font-inverse",
    },
    {
      variant: "flat",
      status: "active",
      class: "bg-primary-500 text-font-inverse",
    },
    {
      variant: "shadow",
      status: "active",
      class: "bg-primary-500 text-font-inverse shadow-focus-primary",
    },
    // completed
    {
      variant: "outlined",
      status: "completed",
      class: "bg-surface-brandMuted border-border-brandSubtle text-font-brand",
    },
    {
      variant: "flat",
      status: "completed",
      class: "bg-surface-brandMuted text-font-brand",
    },
    {
      variant: "shadow",
      status: "completed",
      class: "bg-surface-brandMuted text-font-brand",
    },
  ],
  defaultVariants: {
    variant: "outlined",
    shape: "full",
    status: "pending",
  },
});

function StepperCounter({
  currentStep,
  variant,
  shape,
  status,
}: StepperCounterProps) {
  return (
    <div
      data-active={status === "active" || undefined}
      className={counterStyle({ variant, shape, status })}
    >
      {status === "completed" ? (
        <IconCheck className="text-current" />
      ) : (
        <span>{currentStep}</span>
      )}
    </div>
  );
}

export default StepperCounter;
