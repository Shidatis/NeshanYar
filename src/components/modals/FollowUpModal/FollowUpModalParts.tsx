import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import {
  IconArrowLeft,
  IconCheck,
  IconLightbulb,
} from "icons";
import { Fragment, type ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import {
  STAGE_LABELS,
  type FollowUpStepsState,
} from "./followUpModal.constants";

const STEP_DIGITS = ["۱", "۲"];

/** Two-step header: «نتیجه پیگیری» → next step */
export const FollowUpSteps = ({ current, nextLabel }: FollowUpStepsState) => {
  const labels = ["نتیجه پیگیری", nextLabel];

  return (
    <div className="flex items-start">
      {labels.map((label, index) => {
        const number = index + 1;
        const isActive = number === current;
        const isDone = number < current;

        return (
          <Fragment key={number}>
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  "mx-8x md:mx-12x mt-5 h-px flex-1",
                  isActive ? "bg-border-brand" : "bg-border-subtle",
                )}
              />
            )}
            <div
              aria-current={isActive ? "step" : undefined}
              className="gap-8x flex flex-col items-center"
            >
              <span
                className={cn(
                  "rounded-8r heading-b6 flex size-10 items-center justify-center",
                  isActive
                    ? "bg-primary-500 text-font-inverse"
                    : isDone
                      ? "bg-surface-brandSubtle text-font-brand"
                      : "bg-surface-default text-font-neutral",
                )}
              >
                {isDone ? (
                  <IconCheck width={20} height={20} />
                ) : (
                  STEP_DIGITS[index]
                )}
              </span>
              <span
                className={cn(
                  "heading-6 whitespace-nowrap",
                  isActive ? "text-font-brand" : "text-font-default",
                )}
              >
                {label}
              </span>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
};

/** Full-width choice row with a left arrow */
export const OptionRow = ({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) => (
  <Button
    variant="outlined"
    color="ghost"
    position="between"
    iconLeft={<IconArrowLeft className="shrink-0" />}
    className="bg-surface-defaultWhite text-font-neutral w-full"
    onPress={onPress}
  >
    {label}
  </Button>
);

/** Gray box with a title and a description */
export const HintBox = ({
  title,
  description,
}: {
  title: string;
  description: ReactNode;
}) => (
  <div className="bg-surface-default rounded-12r p-16x gap-8x flex flex-col">
    <p className="heading-b6 text-font-default">{title}</p>
    <p className="body-base text-font-neutral">{description}</p>
  </div>
);

/** Accent (pink) note box */
export const AccentBox = ({
  icon,
  children,
  className,
}: {
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "bg-surface-accentSubtle text-font-accent rounded-8r p-12x gap-8x body-base flex items-center",
      className,
    )}
  >
    {icon}
    {children}
  </div>
);

export const StageBadge = ({ stage }: { stage: SalesOpStage }) => (
  <AccentBox icon={<IconLightbulb className="shrink-0" />}>
    {STAGE_LABELS[stage]}
  </AccentBox>
);

/** Footer with a back button and the screen's primary button; stacked (primary first) below md, where the modal is a sheet */
export const StepFooter = ({
  onBack,
  backLabel = "بازگشت به مرحله قبل",
  hasBackIcon = true,
  children,
}: {
  onBack: () => void;
  backLabel?: string;
  hasBackIcon?: boolean;
  children?: ReactNode;
}) => (
  <div className="border-border-subtle pt-12x gap-16x flex flex-col-reverse border-t border-dashed md:flex-row">
    <Button
      color="ghost"
      className="w-full"
      iconLeft={
        hasBackIcon ? <IconArrowLeft className="shrink-0" /> : undefined
      }
      onPress={onBack}
    >
      {backLabel}
    </Button>
    {children}
  </div>
);

export const ResultIconBox = ({ children }: { children: ReactNode }) => (
  <div className="rounded-12r border-border-success bg-surface-successSubtle text-font-success flex size-12 shrink-0 items-center justify-center border">
    {children}
  </div>
);

/** Final message screen (success / congrats) with a close button */
export const ResultMessage = ({
  icon,
  title,
  children,
  onClose,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) => (
  <div className="gap-24x flex flex-col">
    <div className="gap-12x flex flex-col items-center text-center">
      <ResultIconBox>{icon}</ResultIconBox>
      <h6 className="heading-b6 text-font-default">{title}</h6>
      {children}
    </div>
    <div className="border-border-subtle pt-12x border-t border-dashed">
      <Button color="ghost" className="w-full" onPress={onClose}>
        بستن
      </Button>
    </div>
  </div>
);
