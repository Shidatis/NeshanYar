import type { ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

type ResultTone = "success" | "error";

const TONE_CLASSES: Record<ResultTone, string> = {
  success: "border-border-success bg-surface-successSubtle text-font-success",
  error: "border-border-error bg-surface-errorSubtle text-font-error",
};

export const ResultIconBox = ({
  children,
  tone = "success",
}: {
  children: ReactNode;
  tone?: ResultTone;
}) => (
  <div
    className={cn(
      "rounded-12r flex size-12 shrink-0 items-center justify-center border",
      TONE_CLASSES[tone],
    )}
  >
    {children}
  </div>
);

/** Final message screen (success / error) with a close button */
export const ResultMessage = ({
  icon,
  title,
  tone,
  children,
  onClose,
}: {
  icon: ReactNode;
  title: string;
  tone?: ResultTone;
  children: ReactNode;
  onClose: () => void;
}) => (
  <div className="gap-24x flex flex-col">
    <div className="gap-12x flex flex-col items-center text-center">
      <ResultIconBox tone={tone}>{icon}</ResultIconBox>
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
