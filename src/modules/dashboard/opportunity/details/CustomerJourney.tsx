"use client";

import {
  IconMagnifer,
  IconQuestionSquare,
  IconRouting,
  IconTagPrice,
  IconUser,
} from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import type { OpportunityStageId } from "./types";
import type { SalesOpJourneyStep } from "../opportunity.types";

const STAGE_ICONS: Record<OpportunityStageId, ReactNode> = {
  awareness: <IconUser />,
  evaluation: <IconMagnifer />,
  decision: <IconTagPrice />,
};

const fallbackIcon = <IconRouting />;

type JourneyViewStep = {
  id: string;
  label: string;
  description: string;
  isActive: boolean;
  isCompleted: boolean;
};

type CustomerJourneyProps = {
  journey?: SalesOpJourneyStep[] | null;
  activeStageId?: OpportunityStageId | string;
  className?: string;
};

function buildSteps(
  journey: SalesOpJourneyStep[] | null | undefined,
  // _activeStageId?: string,
): JourneyViewStep[] {
  if (journey && journey.length > 0) {
    return journey.map((step) => ({
      id: String(step.stage),
      label: step.label,
      description: step.description,
      isActive: Boolean(step.current),
      isCompleted: Boolean(step.reached) && !step.current,
    }));
  }

  return [];
}

const CustomerJourney = ({
  journey,
  // activeStageId,
  className,
}: CustomerJourneyProps) => {
  const steps = buildSteps(
    journey,
    // activeStageId
  );

  return (
    <section
      className={cn(
        "border-border-subtle rounded-12r gap-16x from-surface-default via-surface-brandSubtle to-surface-default p-16x flex w-full flex-col border bg-gradient-to-r",
        className,
      )}
    >
      <div className="gap-4x flex flex-col items-start justify-between sm:flex-row sm:items-center">
        <div className="gap-8x flex items-center">
          <IconRouting color="" />
          <h6 className="heading-b6">مسیر مشتری</h6>
        </div>
        <Button
          color="ghost"
          size="sm"
          iconRight={<IconQuestionSquare className="text-font-neutral" />}
          isDisabled
        >
          راهنمایی مسیر مشتری
        </Button>
      </div>

      <ol className="gap-8x pb-4x flex w-full items-start overflow-x-auto">
        {steps.map((stage, index) => {
          const isActive = stage.isActive;
          const isCompleted = stage.isCompleted;
          const isLast = index === steps.length - 1;
          const icon =
            STAGE_ICONS[stage.id as OpportunityStageId] ?? fallbackIcon;

          return (
            <li
              key={stage.id}
              aria-current={isActive ? "step" : undefined}
              className="gap-8x flex min-w-[140px] flex-1 flex-col items-center"
            >
              <div className="flex w-full items-center">
                <span
                  className={cn(
                    "h-px min-w-0 flex-1",
                    index === 0
                      ? "bg-transparent"
                      : isActive || isCompleted
                        ? "bg-border-brand"
                        : "bg-border-subtle",
                  )}
                />
                <span
                  className={cn(
                    "rounded-8r flex size-10 shrink-0 items-center justify-center border",
                    isActive
                      ? "border-border-brand bg-surface-brandSubtle text-font-brand"
                      : isCompleted
                        ? "border-border-brand bg-primary-500 text-font-inverse"
                        : "border-border-subtle bg-surface-default text-font-neutral",
                  )}
                >
                  {icon}
                </span>
                <span
                  className={cn(
                    "h-px min-w-0 flex-1",
                    isLast
                      ? "bg-transparent"
                      : isCompleted
                        ? "bg-border-brand"
                        : "bg-border-subtle",
                  )}
                />
              </div>
              <div className="gap-4x flex w-full flex-col items-center text-center">
                <p
                  className={cn(
                    "heading-6",
                    isActive ? "text-font-brand" : "text-font-default",
                  )}
                >
                  {stage.label}
                </p>
                <p className="body-xs text-font-neutral line-clamp-2">
                  {stage.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default CustomerJourney;
