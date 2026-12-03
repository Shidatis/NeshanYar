import { Fragment } from "react";
import { cn } from "st/utils/utils";
import StepperCounter from "./StepperCounter";

type StepperProps = {
  currentStep: number;
  steps: {
    id: string;
    label: string;
    description: string;
  }[];
};

const Stepper = ({ currentStep, steps }: StepperProps) => {
  return (
    <ol className="gap-16x flex flex-col lg:flex-row lg:items-center">
      {steps.map((step, index) => {
        const status =
          index + 1 < currentStep
            ? "completed"
            : index + 1 === currentStep
              ? "active"
              : "pending";
        const isLast = index === steps.length - 1;
        return (
          <Fragment key={step.id}>
            <li className="gap-8x flex flex-row items-center">
              <StepperCounter
                currentStep={index + 1}
                variant="outlined"
                shape="rounded"
                status={status}
              />
              <div className="flex flex-col text-start">
                <p
                  className={cn(
                    "heading-b6 text-font-neutral",
                    status === "active" && "text-font-brand",
                    status === "completed" && "text-font-default",
                  )}
                >
                  {step.label}
                </p>
                <p className="body-base text-font-neutral">
                  {step.description}
                </p>
              </div>
            </li>
            {!isLast && (
              <span
                className={cn(
                  "bg-border-subtle shrink-0",
                  "h-px w-full",
                  "lg:ms-0 lg:h-px lg:w-auto lg:flex-1 lg:self-center",
                )}
              />
            )}
          </Fragment>
        );
      })}
    </ol>
  );
};

export default Stepper;
