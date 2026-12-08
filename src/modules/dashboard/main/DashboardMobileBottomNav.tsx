"use client";

import UserProfileModal from "@/components/modals/UserProfileModal";
import {
  IconBillCheck,
  IconBillList,
  IconBox,
  IconCashOut,
  IconHome,
  IconTarget,
  IconUser,
  IconUsersGroupRounded,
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
import type { NavItemConfig } from "st/constants/Sidebar";
import { sidebarTone, sidebarToneFromPath } from "st/components/Navigation/sidebar/styles";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import type { SvgIcon } from "st/icons/icon.types";
import { cn } from "st/utils/utils";
import { ACCOUNT_MENU_ITEMS } from "./AccountMenu";

type NavVisualState = "idle" | "activePage";

type BottomNavItem = {
  id: string;
  label: string;
  icon: ComponentType<SvgIcon>;
  href?: string;
  matchPrefixes?: string[];
  kind: "link" | "sales" | "workspace" | "disabled";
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
    kind: "link",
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
    matchPrefixes: [AllTab.settings.link],
  },
];

/** ترتیب LTR نوار پایین حسابداری مطابق طراحی */
const ACCOUNTING_BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  {
    id: "accountingInvoices",
    label: "فاکتورها",
    icon: IconBillCheck,
    href: AllTab.accountingInvoices.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingInvoices.link!],
  },
  {
    id: "accountingFund",
    label: "صندوق",
    icon: IconCashOut,
    href: AllTab.accountingFund.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingFund.link!],
  },
  {
    id: "accountingHome",
    label: "داشبورد",
    icon: IconHome,
    href: AllTab.accountingHome.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingHome.link!],
  },
  {
    id: "accountingUsers",
    label: "کاربران",
    icon: IconUsersGroupRounded,
    href: AllTab.accountingUsers.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingUsers.link!],
  },
  {
    id: "accountingProducts",
    label: "کالاها",
    icon: IconBox,
    href: AllTab.accountingProducts.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingProducts.link!],
  },
];

const SALES_MENU_ITEMS = [
  {
    id: "opportunities",
    label: "فرصت‌های فروش",
    href: "/dashboard/opportunity",
  },
  { id: "pricing", label: "قیمت‌گذاری", href: "/dashboard/pricing" },
  {
    id: "proformas",
    label: "پیش‌فاکتورها",
    href: "/dashboard/performa-invoices",
  },
];

const WORKSPACE_MENU_ITEMS = ACCOUNT_MENU_ITEMS.filter((item) =>
  ["upgrade", "profile", "workspace", "settings"].includes(item.id),
).map((item) => ({
  ...item,
  label: item.id === "workspace" ? "تغییر - افزودن میزکار" : item.label,
}));

const isPrefixActive = (pathname: string, prefixes?: string[]) => {
  if (!prefixes?.length) return false;
  return prefixes.some((prefix) => {
    if (prefix === "/dashboard" || prefix === "/accounting") {
      return pathname === prefix || pathname === `${prefix}/`;
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
};

const itemClassName = (state: NavVisualState) =>
  cn(
    "flex size-[52px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-full px-8x py-4x outline-none transition-[background-color,box-shadow,color,border-color]",
    "notif-sm leading-[18px]",
    state === "idle" && "bg-surface-default text-font-default",
    state === "activePage" &&
      "bg-surface-brandMuted text-font-brand border-border-brand border",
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
        offset={18}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150  z-50 w-[calc(100vw-16px)] overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <div className=" bg-surface-defaultWhite rounded-12r p-8x flex w-full flex-col overflow-hidden shadow-sm">
          <div
            className="border-border-brand px-12x py-8x gap-8x flex "
            dir="rtl"
          >
            <div className="bg-primary-500 h-[22px] w-[8px] rounded-full" />
            <p className="heading-6 text-font-brand text-right">{title}</p>
          </div>
          <Menu
            aria-label={ariaLabel}
            onAction={onAction}
            className="flex w-full flex-col items-stretch outline-none"
            dir="rtl"
          >
            {items.map((item) => (
              <MenuItem
                key={item.id}
                id={item.id}
                textValue={item.label}
                isDisabled={item.isDisabled}
                className={cn(
                  "body-base text-font-neutral px-12x py-12x flex min-h-[46px] flex-1 cursor-pointer  text-right  outline-none",
                  "data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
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

const DashboardMobileBottomNav = ({ items }: { items?: NavItemConfig[] }) => {
  const pathname = usePathname();
  const profileRef = useModalRef();
  const isAccounting = Boolean(items) || pathname.startsWith("/accounting");
  const navItems: BottomNavItem[] = isAccounting
    ? ACCOUNTING_BOTTOM_NAV_ITEMS
    : BOTTOM_NAV_ITEMS;
  const tone = sidebarToneFromPath(pathname);

  const workspaceItems = WORKSPACE_MENU_ITEMS.map((item) =>
    item.id === "profile"
      ? { ...item, onAction: () => profileRef.current.open() }
      : item,
  );

  const activeId =
    navItems.find((item) => isPrefixActive(pathname, item.matchPrefixes))?.id ??
    null;

  const getState = (item: BottomNavItem): NavVisualState =>
    activeId === item.id ? "activePage" : "idle";

  return (
    <nav
      aria-label="ناوبری موبایل"
      dir="ltr"
      className={cn(
        "border-border-subtle shrink-0 border-t md:hidden",
        sidebarTone({ tone }),
      )}
    >
      <ul className="px-16x py-12x flex items-center justify-between">
        {navItems.map((item) => {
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
                aria-current={state === "activePage" ? "page" : undefined}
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
