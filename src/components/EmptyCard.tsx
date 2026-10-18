import { IconHand } from "icons";
import type { ReactNode } from "react";
import { cn } from "st/utils/utils";

type Props = {
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
};

/** Empty state: hand icon, title, description and an optional action */
const EmptyCard = ({ title, description, action, className }: Props) => (
  <div
    className={cn(
      "border-border-subtle bg-surface-defaultWhite rounded-12r p-24x gap-16x flex flex-col items-center border text-center",
      className,
    )}
  >
    <div className="rounded-8r bg-surface-brandSubtle text-font-brand flex size-10 shrink-0 items-center justify-center">
      <IconHand />
    </div>
    <div className="gap-8x flex max-w-[440px] flex-col">
      <p className="heading-b6 text-font-default">{title}</p>
      <p className="body-base text-font-neutral">{description}</p>
    </div>
    {action}
  </div>
);

export default EmptyCard;
