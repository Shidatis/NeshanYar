import type { ReactNode } from "react";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

export type ProactiveWidgetAccent = "success" | "error" | "info";

type Props = {
  label: string;
  title: string;
  subtitle?: string;
  viewAllLabel?: string;
  onViewAll?: () => void;
  accent: ProactiveWidgetAccent;
  children: ReactNode;
};

const accentClass: Record<ProactiveWidgetAccent, string> = {
  success:
    "border-border-success from-surface-successSubtle to-surface-defaultWhite",
  error: "border-border-error from-surface-errorSubtle to-surface-defaultWhite",
  info: "border-border-info from-surface-infoSubtle to-surface-defaultWhite",
};

const labelClass: Record<ProactiveWidgetAccent, string> = {
  success: "text-font-success",
  error: "text-font-error",
  info: "text-font-info",
};

const ProactiveWidgetCard = ({
  label,
  title,
  subtitle,
  viewAllLabel = "مشاهده همه",
  onViewAll,
  accent,
  children,
}: Props) => {
  return (
    <section
      className={cn(
        "gap-16x flex flex-col rounded-12r border bg-linear-to-b p-16x",
        accentClass[accent],
      )}
    >
      <div className="gap-12x flex flex-col md:flex-row md:items-start md:justify-between">
        <Button
          variant="outlined"
          color="ghost"
          size="sm"
          className="order-1 w-full shrink-0 md:order-2 md:w-auto"
          onPress={onViewAll}
        >
          {viewAllLabel}
        </Button>
        <div className="gap-4x order-2 flex min-w-0 flex-col md:order-1">
          <span className={cn("caption-md", labelClass[accent])}>{label}</span>
          <h2 className="heading-b6 text-font-default">{title}</h2>
          {subtitle ? (
            <span className="caption-md text-font-neutral hidden md:block">
              {subtitle}
            </span>
          ) : null}
        </div>
      </div>
      <div className="gap-0 flex flex-col">{children}</div>
    </section>
  );
};

export default ProactiveWidgetCard;
