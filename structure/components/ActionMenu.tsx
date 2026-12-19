"use client";

import {
  cloneElement,
  useCallback,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import type { Key, MenuTriggerProps } from "react-aria-components";
import { Menu, MenuItem, MenuTrigger, Popover } from "react-aria-components";
import type { SvgIcon } from "st/icons/icon.types";
import { cn } from "st/utils/utils";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import type { PlanFeatureKey } from "@/modules/dashboard/subscription/planAccess";

import ActionMenuSections from "./ActionMenuSections";

export type ActionMenuSection = {
  id: string;
  label: string;
  content: ReactNode;
  isDisabled?: boolean;
};

export type ActionMenuTone = "default" | "danger" | "success";

export type ActionMenuItem = {
  id: string;
  label: string;
  icon?: ComponentType<SvgIcon>;
  tone?: ActionMenuTone;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
  onAction?: () => void;
};

type Placement =
  "bottom" | "bottom start" | "bottom end" | "top" | "top start" | "top end";

export type ActionMenuProps = {
  /** Optional informational submenus; ordinary action menus are unchanged. */
  sections?: ActionMenuSection[];
  renderSearchResults?: (query: string) => ReactNode;
  trigger: ReactElement;
  items: ActionMenuItem[];
  ariaLabel: string;
  placement?: Placement;
  offset?: number;
  onAction?: (key: Key) => void;
  triggerProps?: Omit<MenuTriggerProps, "children">;
  className?: string;
  /** Stretch the menu to the trigger button width (`--trigger-width`). */
  matchTriggerWidth?: boolean;
};

const ITEM_HEIGHT = 48;
const MENU_PADDING = 16;

const itemToneClass: Record<ActionMenuTone, string> = {
  default:
    "text-font-default data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
  danger:
    "text-font-error data-[focused]:bg-surface-errorSubtle data-[hovered]:bg-surface-errorSubtle",
  success:
    "text-font-success data-[focused]:bg-surface-successSubtle data-[hovered]:bg-surface-successSubtle",
};

function flipPlacement(placement: Placement): Placement {
  if (placement.startsWith("bottom")) {
    return placement.replace("bottom", "top") as Placement;
  }
  if (placement.startsWith("top")) {
    return placement.replace("top", "bottom") as Placement;
  }
  return placement;
}

const FlatActionMenu = ({
  trigger,
  items,
  ariaLabel,
  placement = "bottom start",
  offset = 8,
  onAction,
  triggerProps,
  className,
  matchTriggerWidth = false,
}: ActionMenuProps) => {
  const notifyPlanLock = useNotifyPlanLock();
  const [triggerNode, setTriggerNode] = useState<HTMLElement | null>(null);
  const [resolvedPlacement, setResolvedPlacement] =
    useState<Placement>(placement);

  const setTriggerRef = useCallback((node: HTMLElement | null) => {
    setTriggerNode(node);
  }, []);

  const handleAction = (key: Key) => {
    const item = items.find((entry) => entry.id === String(key));
    if (item?.planLocked) {
      if (item.planFeature) {
        notifyPlanLock?.(item.planFeature as PlanFeatureKey);
      }
      return;
    }
    item?.onAction?.();
    onAction?.(key);
  };

  const resolvePlacement = (): Placement => {
    if (!triggerNode) return placement;

    const rect = triggerNode.getBoundingClientRect();
    const menuHeight = items.length * ITEM_HEIGHT + MENU_PADDING;
    const spaceBelow = window.innerHeight - rect.bottom - offset;
    const spaceAbove = rect.top - offset;

    if (placement.startsWith("bottom")) {
      if (spaceBelow < menuHeight && spaceAbove > spaceBelow) {
        return flipPlacement(placement);
      }
      return placement;
    }

    if (placement.startsWith("top")) {
      if (spaceAbove < menuHeight && spaceBelow > spaceAbove) {
        return flipPlacement(placement);
      }
      return placement;
    }

    return placement;
  };

  const triggerWithRef = cloneElement(trigger, {
    ref: setTriggerRef,
  } as Partial<typeof trigger.props>);

  return (
    <MenuTrigger
      {...triggerProps}
      onOpenChange={(isOpen) => {
        if (isOpen) setResolvedPlacement(resolvePlacement());
        else setResolvedPlacement(placement);
        triggerProps?.onOpenChange?.(isOpen);
      }}
    >
      {triggerWithRef}
      <Popover
        placement={resolvedPlacement}
        offset={offset}
        shouldFlip
        containerPadding={8}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <Menu
          aria-label={ariaLabel}
          onAction={handleAction}
          className={cn(
            "border-border-subtle bg-surface-defaultWhite py-8x rounded-12r flex max-h-[inherit] flex-col overflow-y-auto border shadow-md outline-none",
            matchTriggerWidth ? "w-[var(--trigger-width)]" : "w-max",
            className,
          )}
        >
          {items.map(
            ({
              id,
              label,
              icon: Icon,
              tone = "default",
              isDisabled,
              planLocked,
            }) => (
              <MenuItem
                key={id}
                id={id}
                isDisabled={Boolean(isDisabled) && !planLocked}
                className={cn(
                  "gap-12x px-16x py-12x rtl body-base flex cursor-pointer items-center outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
                  planLocked && "cursor-not-allowed opacity-40",
                  matchTriggerWidth ? "min-w-0" : "whitespace-nowrap",
                  itemToneClass[tone],
                )}
              >
                {Icon ? <Icon /> : null}
                <span className={cn(matchTriggerWidth && "truncate")}>
                  {label}
                </span>
              </MenuItem>
            ),
          )}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

export default function ActionMenu(props: ActionMenuProps) {
  return props.sections?.length ? (
    <ActionMenuSections {...props} sections={props.sections} />
  ) : (
    <FlatActionMenu {...props} />
  );
}
