"use client";

import { useRouter } from "next/navigation";
import type { ComponentType } from "react";
import { IconAltArrowDown } from "icons";
import { cn } from "st/utils/utils";
import { AllTab, type TabKey } from "st/constants/tabular";
import { getNavLink } from "st/utils/navigation";
import type { SvgIcon } from "st/icons/icon.types";
import HomeNavItems, { homeNavItem, type HomeNavItemVariants } from "./HomeNavItems";

type HomeNavGroupProps = Pick<HomeNavItemVariants, "variant" | "iconPosition"> & {
  itemKey: TabKey;
  icon?: ComponentType<SvgIcon>;
  childKeys: TabKey[];
  selectedKey: TabKey;
  expanded: boolean;
  disabled?: boolean;
  onToggle: () => void;
  onExpand: () => void;
  onNavigate?: () => void;
  radius?: "rounded" | "default";
  size?: "small" | "large";
};

const HomeNavGroup = ({
  itemKey,
  icon: Icon,
  childKeys,
  selectedKey,
  expanded,
  variant,
  iconPosition,
  disabled = false,
  onToggle,
  onExpand,
  onNavigate,
  radius,
  size,
}: HomeNavGroupProps) => {
  const router = useRouter();
  const isActive = childKeys.includes(selectedKey);
  const firstLink = childKeys.length ? getNavLink(childKeys[0]) : null;

  const goToFirstChild = () => {
    onExpand();
    if (firstLink) {
      router.push(firstLink);
      onNavigate?.();
    }
  };

  return (
    <>
      <div
        className={cn(
          homeNavItem({ variant, iconPosition, radius, disabled, size }),
          "justify-between p-0",
        )}
        data-selected={isActive || undefined}
      >
        <button
          type="button"
          className={cn(
            "gap-8x px-16x py-8x flex flex-1 items-center text-start outline-none",
            iconPosition === "end" && "flex-row-reverse justify-between",
          )}
          disabled={disabled}
          onClick={goToFirstChild}
        >
          {Icon && <Icon width={20} height={20} className="shrink-0" aria-hidden />}
          <span>{AllTab[itemKey].label}</span>
        </button>

        <button
          type="button"
          className="px-12x py-8x outline-none"
          disabled={disabled}
          aria-expanded={expanded}
          aria-label={expanded ? "بستن زیرمنو" : "باز کردن زیرمنو"}
          onClick={onToggle}
        >
          <IconAltArrowDown
            width={20}
            height={20}
            aria-hidden
            className={cn(
              "shrink-0 transition-transform duration-700",
              expanded && "rotate-180",
            )}
          />
        </button>
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-700 ease-in-out",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!expanded}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="gap-4x p-8x flex w-full flex-col">
            {childKeys.map((childKey) => (
              <li key={childKey} className="w-full">
                <HomeNavItems
                  itemKey={childKey}
                  variant={variant}
                  iconPosition={iconPosition}
                  selected={childKey === selectedKey}
                  onNavigate={onNavigate}
                  radius={radius}
                  size={size}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default HomeNavGroup;