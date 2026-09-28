"use client";
import { ReactNode, useState } from "react";
import { IconAltArrowDown, IconAltArrowUp } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import MobileCard from "./MobileCard";

interface IMobileExpandableCardProps {
  children: ReactNode;
  details: ReactNode;
  /** Content shown only while collapsed (e.g. a primary action). */
  collapsedExtra?: ReactNode;
  className?: string;
  detailsClassName?: string;
  defaultOpen?: boolean;
  openLabel?: string;
  closeLabel?: string;
}

const MobileExpandableCard: React.FC<IMobileExpandableCardProps> = ({
  children,
  details,
  collapsedExtra,
  className,
  detailsClassName,
  defaultOpen = false,
  openLabel = "جزئیات بیشتر",
  closeLabel = "بستن جزئیات",
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <MobileCard
      className={cn(
        "border-border-subtle flex flex-col rounded-xl border",
        className,
      )}
    >
      <div
        className={cn(
          "transition-[border-color] duration-300",
          open && "border-border-subtle border-b border-dashed",
        )}
      >
        {children}
        {!open && collapsedExtra}
      </div>

      <div
        className={cn(
          "grid bg-surface-default transition-[grid-template-rows,opacity] duration-300 ease-in-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              "transition-transform duration-300 ease-out",
              open ? "translate-y-0" : "translate-y-1",
              detailsClassName,
            )}
          >
            {details}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-8x p-16x">
        <Button
          variant="default"
          color="ghost"
          shape="default"
          className="text-font-default w-full rounded-xl border-none px-16x "
          onPress={() => setOpen((prev) => !prev)}
          iconLeft={
            <span
              className={cn(
                "inline-flex transition-transform duration-300",
                open && "rotate-180",
              )}
            >
              <IconAltArrowDown />
            </span>
          }
        >
          {open ? closeLabel : openLabel}
        </Button>
      </div>
    </MobileCard>
  );
};

export default MobileExpandableCard;
