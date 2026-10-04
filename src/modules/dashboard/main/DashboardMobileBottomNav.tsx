"use client";

import {
  IconHamburgerMenu,
  IconHome,
  IconLogout,
  IconSettings,
  IconTarget,
  IconUser,
  IconUsersGroupTwoRounded,
} from "icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentType } from "react";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { SendApi } from "st/constants/api";
import type { NavItemConfig } from "st/constants/Sidebar";
import { AllTab, type TabKey } from "st/constants/tabular";
import type { SvgIcon } from "st/icons/icon.types";
import { api } from "st/lib/api";
import { useUserStore } from "st/store/user";
import { getActiveTabKey, getNavLink } from "st/utils/navigation";
import { cn } from "st/utils/utils";

const BOTTOM_NAV_ITEMS: NavItemConfig[] = [
  { key: "registerOrder", icon: IconTarget, children: ["Opportunity"] },
  { key: "dashboard", icon: IconHome },
  { key: "customers", icon: IconUsersGroupTwoRounded },
  { key: "settings", icon: IconSettings },
];

function getItemHref(item: NavItemConfig): string | undefined {
  const ownLink = getNavLink(item.key);
  if (ownLink) return ownLink;

  const firstChild = item.children?.[0];
  return firstChild ? getNavLink(firstChild) : undefined;
}

function isItemSelected(item: NavItemConfig, selectedKey: TabKey): boolean {
  if (item.key === selectedKey) return true;
  return item.children?.includes(selectedKey) ?? false;
}

const circleClassName = (selected: boolean) =>
  cn(
    "flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow,color]",
    selected
      ? "bg-primary-600 text-font-inverse shadow-[0_0_14px_rgba(12,158,158,0.45)]"
      : "bg-surface-subtle text-font-default",
  );

type NavCircleProps = {
  icon: ComponentType<SvgIcon>;
  label: string;
  selected?: boolean;
};

const NavCircleIcon = ({ icon: Icon, selected = false }: NavCircleProps) => (
  <span className={circleClassName(selected)} aria-hidden>
    <Icon width={22} height={22} color="" />
  </span>
);

async function logout() {
  try {
    await api(SendApi.logout, { method: "POST" });
  } catch {}

  useUserStore.getState().clearUser();
  window.location.assign("/login");
}

const DashboardMobileBottomNav = () => {
  const pathname = usePathname();
  const router = useRouter();
  const selectedKey = getActiveTabKey(pathname, BOTTOM_NAV_ITEMS);

  return (
    <nav
      aria-label="ناوبری موبایل"
      dir="ltr"
      className="border-border-subtle bg-surface-defaultWhite shrink-0 border-t md:hidden"
    >
      <ul className="px-20x py-12x flex items-center justify-between">
        <li>
          <ActionMenu
            ariaLabel="منوی حساب"
            placement="top start"
            trigger={
              <Button
                iconLeft={<IconHamburgerMenu width={22} height={22} />}
                color="ghost"
                shape="rounded"
                aria-label="منوی حساب"
                className="bg-surface-subtle text-font-default size-11! border-0 p-0 shadow-none hover:shadow-none"
              />
            }
            items={[
              { id: "profile", label: "پروفایل", icon: IconUser },
              {
                id: "workspace",
                label: "میزکار",
                icon: IconHome,
                onAction: () => router.push("/dashboard"),
              },
              {
                id: "logout",
                label: "خروج از حساب",
                icon: IconLogout,
                tone: "danger",
                onAction: () => {
                  void logout();
                },
              },
            ]}
          />
        </li>

        {BOTTOM_NAV_ITEMS.map((item) => {
          const href = getItemHref(item);
          if (!href || !item.icon) return null;

          const selected = selectedKey
            ? isItemSelected(item, selectedKey)
            : false;
          const label = AllTab[item.key].label;

          return (
            <li key={item.key}>
              <Link
                href={href}
                aria-label={label}
                aria-current={selected ? "page" : undefined}
              >
                <NavCircleIcon
                  icon={item.icon}
                  label={label}
                  selected={selected}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default DashboardMobileBottomNav;
