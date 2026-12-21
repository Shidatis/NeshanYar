import type { ReactNode } from "react";
import { cn } from "st/utils/utils";
import type { ProactiveWidgetAccent } from "./ProactiveWidgetCard";

type Props = {
  accent: ProactiveWidgetAccent;
  title: string;
  meta: ReactNode;
  action: ReactNode;
};

const accentBorderClass: Record<ProactiveWidgetAccent, string> = {
  success: "border-s-border-success",
  error: "border-s-border-error",
  info: "border-s-border-info",
};

const ProactiveListItem = ({ accent, title, meta, action }: Props) => {
  return (
    <div className="border-border-subtle gap-12x flex flex-col border-b py-12x last:border-b-0 md:flex-row md:items-center md:justify-between">
      <div
        className={cn(
          "gap-4x ps-12x flex min-w-0 flex-col border-s-3",
          accentBorderClass[accent],
        )}
      >
        <span className="body-base text-font-default font-medium">{title}</span>
        <div className="caption-md text-font-neutral gap-x-12x gap-y-4x flex flex-wrap">
          {meta}
        </div>
      </div>
      <div className="shrink-0 self-start md:self-auto">{action}</div>
    </div>
  );
};

export default ProactiveListItem;
