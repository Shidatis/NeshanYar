"use client";

import type { ComponentType, ReactElement } from "react";
import type { Key, MenuTriggerProps } from "react-aria-components";
import { Menu, MenuItem, MenuTrigger, Popover } from "react-aria-components";
import type { SvgIcon } from "st/icons/icon.types";
import { cn } from "st/utils/utils";

export type ActionMenuTone = "default" | "danger";

export type ActionMenuItem = {
  id: string;
  label: string;
  icon?: ComponentType<SvgIcon>;
  tone?: ActionMenuTone;
  isDisabled?: boolean;
  onAction?: () => void;
};

export type ActionMenuProps = {
  trigger: ReactElement;
  items: ActionMenuItem[];
  ariaLabel: string;
  placement?:
    "bottom" | "bottom start" | "bottom end" | "top" | "top start" | "top end";
  offset?: number;
  onAction?: (key: Key) => void;
  triggerProps?: Omit<MenuTriggerProps, "children">;
  className?: string;
};

const itemToneClass: Record<ActionMenuTone, string> = {
  default:
    "text-font-default data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
  danger:
    "text-font-error data-[focused]:bg-surface-errorSubtle data-[hovered]:bg-surface-errorSubtle",
};

const ActionMenu = ({
  trigger,
  items,
  ariaLabel,
  placement = "bottom start",
  offset = 8,
  onAction,
  triggerProps,
  className,
}: ActionMenuProps) => {
  const handleAction = (key: Key) => {
    items.find((item) => item.id === String(key))?.onAction?.();
    onAction?.(key);
  };

  return (
    <MenuTrigger {...triggerProps}>
      {trigger}
      <Popover
        placement={placement}
        offset={offset}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <Menu
          aria-label={ariaLabel}
          onAction={handleAction}
          className={cn(
            "border-border-subtle bg-surface-defaultWhite py-8x rounded-12r flex w-max flex-col overflow-hidden border shadow-md outline-none",
            className,
          )}
        >
          {items.map(
            ({ id, label, icon: Icon, tone = "default", isDisabled }) => (
              <MenuItem
                key={id}
                id={id}
                isDisabled={isDisabled}
                className={cn(
                  "gap-12x px-16x py-12x rtl body-base flex cursor-pointer items-center whitespace-nowrap outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
                  itemToneClass[tone],
                )}
              >
                {Icon ? <Icon width={24} height={24} /> : null}
                <span>{label}</span>
              </MenuItem>
            ),
          )}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

export default ActionMenu;
