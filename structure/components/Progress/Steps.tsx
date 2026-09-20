import { cn } from "st/utils/utils";

export type StepItem = {
  id: string;
  label: string;
};

type StepsProps = {
  steps: readonly StepItem[];
  activeIndex?: number;
  className?: string;
};

const getStepState = (index: number, activeIndex: number) => {
  if (index === activeIndex) return "active" as const;
  if (index < activeIndex) return "completed" as const;
  return "upcoming" as const;
};

const pillClassName = (state: "active" | "completed" | "upcoming") =>
  cn(
    "body-base relative z-1 flex h-[42px] shrink-0 items-center justify-center rounded-12r px-16x text-center whitespace-nowrap",
    "text-font-brand bg-surface-brandSubtle",
    state === "active" && "border-border-brand border",
  );

const Steps = ({ steps, activeIndex = 0, className }: StepsProps) => {
  return (
    <nav aria-label="مراحل سفارش" className={cn("w-full", className)}>
      {/* Mobile — vertical */}
      <ol className="gap-24x flex w-full flex-col items-center md:hidden">
        {steps.map((step, index) => {
          const state = getStepState(index, activeIndex);
          const isActive = state === "active";

          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="flex w-full max-w-[280px] items-center"
            >
              <span
                className={cn(
                  "h-px min-w-0 flex-1",
                  isActive ? "bg-border-brand" : "bg-border-strong",
                )}
              />
              <span className={cn(pillClassName(state), "mx-8x min-w-[140px]")}>
                {step.label}
              </span>
              <span
                className={cn(
                  "h-px min-w-0 flex-1",
                  isActive ? "bg-border-brand" : "bg-border-strong",
                )}
              />
            </li>
          );
        })}
      </ol>

      {/* Desktop — horizontal */}
      <ol className="hidden w-full items-center md:flex">
        {steps.map((step, index) => {
          const state = getStepState(index, activeIndex);
          const isActive = state === "active";

          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="flex min-w-0 flex-1 items-center"
            >
              <span
                className={cn(
                  "h-px min-w-0 flex-1",
                  isActive ? "bg-border-brand" : "bg-border-subtle",
                )}
              />
              <span className={cn(pillClassName(state), "mx-8x")}>
                {step.label}
              </span>
              <span
                className={cn(
                  "h-px min-w-0 flex-1",
                  isActive ? "bg-border-brand" : "bg-border-subtle",
                )}
              />
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Steps;
