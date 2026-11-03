"use client";

import UserProfileModal from "@/components/modals/UserProfileModal";
import {
  IconBillList,
  IconHome,
  IconTarget,
  IconUser,
  IconUsersGroupTwoRounded,
} from "icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType, ReactNode } from "react";
import {
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  Button as AriaButton,
} from "react-aria-components";
import type { Key } from "react-aria-components";
import { useModalRef } from "st/hooks/ModalRef";
import type { SvgIcon } from "st/icons/icon.types";
import { cn } from "st/utils/utils";
import { ACCOUNT_MENU_ITEMS } from "./AccountMenu";

type NavVisualState = "idle" | "activePage" | "dashboard" | "dashboardActive";

type BottomNavItem = {
  id: string;
  label: string;
  icon: ComponentType<SvgIcon>;
  href?: string;
  matchPrefixes?: string[];
  kind: "link" | "dashboard" | "sales" | "workspace" | "disabled";
};

const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  {
    id: "projects",
    label: "پروژه‌ها",
    icon: IconBillList,
    kind: "disabled",
  },
  {
    id: "sales",
    label: "فروش",
    icon: IconTarget,
    kind: "sales",
    matchPrefixes: [
      "/dashboard/opportunity",
      "/dashboard/pricing",
      "/dashboard/performa-invoices",
    ],
  },
  {
    id: "dashboard",
    label: "داشبورد",
    icon: IconHome,
    href: "/dashboard",
    kind: "dashboard",
    matchPrefixes: ["/dashboard"],
  },
  {
    id: "customers",
    label: "مشتریان",
    icon: IconUsersGroupTwoRounded,
    href: "/dashboard/customers",
    kind: "link",
    matchPrefixes: ["/dashboard/customers"],
  },
  {
    id: "workspace",
    label: "میزکار",
    icon: IconUser,
    kind: "workspace",
  },
];

const SALES_MENU_ITEMS = [
  { id: "opportunities", label: "فرصت‌های فروش", href: "/dashboard/opportunity" },
  { id: "pricing", label: "قیمت‌گذاری", href: "/dashboard/pricing" },
  {
    id: "proformas",
    label: "پیش‌فاکتورها",
    href: "/dashboard/performa-invoices",
  },
];

const WORKSPACE_MENU_ITEMS = ACCOUNT_MENU_ITEMS.filter((item) =>
  ["upgrade", "profile", "workspace"].includes(item.id),
).map((item) => ({
  id: item.id,
  label:
    item.id === "workspace" ? "تغییر - افزودن میزکار" : item.label,
  onAction: item.onAction,
}));

const isPrefixActive = (pathname: string, prefixes?: string[]) => {
  if (!prefixes?.length) return false;
  return prefixes.some((prefix) => {
    if (prefix === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/dashboard/";
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
};

const itemClassName = (state: NavVisualState) =>
  cn(
    "flex size-[52px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-full px-8x py-4x outline-none transition-[background-color,box-shadow,color,border-color]",
    "notif-sm leading-[18px]",
    state === "idle" && "bg-surface-subtle text-font-default",
    state === "activePage" &&
      "bg-surface-default text-font-brand border-border-brand border",
    state === "dashboard" && "bg-primary-500 text-font-inverse",
    state === "dashboardActive" &&
      "bg-primary-700 text-font-inverse shadow-[0_0_2px_2px_var(--color-primary-100)]",
  );

type NavCircleProps = {
  icon: ComponentType<SvgIcon>;
  label: string;
  state: NavVisualState;
  className?: string;
};

const NavCircle = ({ icon: Icon, label, state, className }: NavCircleProps) => (
  <span className={cn(itemClassName(state), className)}>
    <Icon width={16} height={16} color="" className="shrink-0" />
    <span className="whitespace-nowrap">{label}</span>
  </span>
);

type SheetMenuProps = {
  title: string;
  ariaLabel: string;
  trigger: ReactNode;
  items: {
    id: string;
    label: string;
    href?: string;
    onAction?: () => void;
    isDisabled?: boolean;
  }[];
};

const BottomSheetMenu = ({
  title,
  ariaLabel,
  trigger,
  items,
}: SheetMenuProps) => {
  const router = useRouter();

  const onAction = (key: Key) => {
    const item = items.find((entry) => entry.id === String(key));
    if (!item || item.isDisabled) return;
    item.onAction?.();
    if (item.href) router.push(item.href);
  };

  return (
    <MenuTrigger>
      {trigger}
      <Popover
        placement="top"
        offset={8}
        containerPadding={8}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 w-[calc(100vw-16px)] overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <div className="border-border-brand bg-surface-defaultWhite rounded-6r flex w-full flex-col overflow-hidden border">
          <div className="border-border-brand px-12x py-8x border-b">
            <p className="body-base text-font-default">{title}</p>
          </div>
          <Menu
            aria-label={ariaLabel}
            onAction={onAction}
            className="flex w-full items-stretch outline-none"
          >
            {items.map((item, index) => (
              <MenuItem
                key={item.id}
                id={item.id}
                textValue={item.label}
                isDisabled={item.isDisabled}
                className={cn(
                  "body-base text-font-neutral px-12x py-12x flex min-h-[46px] flex-1 cursor-pointer items-center justify-center text-center outline-none",
                  "data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
                  index > 0 && "border-border-subtle border-s",
                )}
              >
                {item.label}
              </MenuItem>
            ))}
          </Menu>
        </div>
      </Popover>
    </MenuTrigger>
  );
};

const DashboardMobileBottomNav = () => {
  const pathname = usePathname();
  const profileRef = useModalRef();

  const workspaceItems = WORKSPACE_MENU_ITEMS.map((item) =>
    item.id === "profile"
      ? { ...item, onAction: () => profileRef.current.open() }
      : item,
  );

  const activeId =
    BOTTOM_NAV_ITEMS.find(
      (item) =>
        item.kind !== "dashboard" && isPrefixActive(pathname, item.matchPrefixes),
    )?.id ??
    (isPrefixActive(pathname, ["/dashboard"]) ? "dashboard" : null);

  const getState = (item: BottomNavItem): NavVisualState => {
    if (item.kind === "dashboard") {
      return activeId === "dashboard" ? "dashboardActive" : "dashboard";
    }
    return activeId === item.id ? "activePage" : "idle";
  };

  return (
    <nav
      aria-label="ناوبری موبایل"
      dir="ltr"
      className="border-border-subtle bg-surface-defaultWhite shrink-0 border-t md:hidden"
    >
      <ul className="px-16x py-12x flex items-center justify-between">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const state = getState(item);
          const circle = (
            <NavCircle icon={item.icon} label={item.label} state={state} />
          );

          if (item.kind === "sales") {
            return (
              <li key={item.id}>
                <BottomSheetMenu
                  title="فروش"
                  ariaLabel="منوی فروش"
                  trigger={
                    <AriaButton
                      aria-label={item.label}
                      className="cursor-pointer outline-none"
                    >
                      {circle}
                    </AriaButton>
                  }
                  items={[...SALES_MENU_ITEMS]}
                />
              </li>
            );
          }

          if (item.kind === "workspace") {
            return (
              <li key={item.id}>
                <BottomSheetMenu
                  title="میزکار"
                  ariaLabel="منوی میزکار"
                  trigger={
                    <AriaButton
                      aria-label={item.label}
                      className="cursor-pointer outline-none"
                    >
                      {circle}
                    </AriaButton>
                  }
                  items={workspaceItems}
                />
              </li>
            );
          }

          if (item.kind === "disabled" || !item.href) {
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={item.label}
                  disabled
                  className="cursor-not-allowed opacity-60 outline-none"
                >
                  {circle}
                </button>
              </li>
            );
          }

          return (
            <li key={item.id}>
              <Link
                href={item.href}
                aria-label={item.label}
                aria-current={
                  state === "activePage" || state === "dashboardActive"
                    ? "page"
                    : undefined
                }
                className="outline-none"
              >
                {circle}
              </Link>
            </li>
          );
        })}
      </ul>
      <UserProfileModal ref={profileRef} />
    </nav>
  );
};

export default DashboardMobileBottomNav;
