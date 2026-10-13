"use client";

import { cn } from "st/utils/utils";
import { tv } from "tailwind-variants";

const cardStyles = tv({
  slots: {
    base: "group gap-8x p-12x rounded-10r flex w-full flex-col border transition-colors duration-300 ease-in-out",
    title: "heading-6 transition-colors duration-300",
    description: "body-base text-font-neutral",
  },
  variants: {
    active: {
      true: {
        base: "bg-surface-brandSubtle border-border-brandSubtle",
        title: "text-font-brand",
      },
      false: {
        base: "bg-surface-defaultWhite border-border-subtle hover:border-border-brandSubtle",
        title: "text-font-default group-hover:text-font-brand",
      },
    },
  },
  defaultVariants: { active: false },
});

interface OpportunitiesOnboardingTourCardProps {
  title: string;
  description: string;
  step?: number;
  active?: boolean;
  className?: string;
}

const OpportunitiesOnboardingTourCard = ({
  title,
  description,
  step,
  active = false,
  className,
}: OpportunitiesOnboardingTourCardProps) => {
  const styles = cardStyles({ active });

  return (
    <div
      className={cn(styles.base(), className)}
      aria-current={active ? "step" : undefined}
    >
      <h6 className={styles.title()}>
        {step != null ? `${step}. ${title}` : title}
      </h6>
      <p className={styles.description()}>{description}</p>
    </div>
  );
};

export default OpportunitiesOnboardingTourCard;
