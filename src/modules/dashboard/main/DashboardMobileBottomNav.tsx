"use client";

import UserProfileModal from "@/components/modals/UserProfileModal";
import {
  formatSubscriptionPlanTitle,
  getRemainingPlanDays,
} from "@/modules/dashboard/subscription/SubscriptionBanner";
import BuySubscriptionModal from "@/modules/dashboard/wallet/BuySubscriptionModal";
import { canAccessWallet } from "@/modules/dashboard/wallet/canAccessWallet";
import type { CurrentSubscriptionResponse } from "@/modules/dashboard/wallet/wallet.types";
import { openWorkspaceForm } from "@/modules/dashboard/workspace/WorkspaceForm";
import {
  useSyncActiveWorkspace,
  useWorkspaces,
} from "@/modules/dashboard/workspace/useWorkspaceApi";
import {
  getRoleLabel,
  type WorkspaceListItem,
} from "@/modules/dashboard/workspace/workspace.types";
import {
  IconAdd,
  IconAltArrowLeft,
  IconAltArrowUp,
  IconBillCheck,
  IconBox,
  IconCallChatRounded,
  IconCashOut,
  IconChatLine,
  IconDocuments,
  IconGarage,
  IconHome,
  IconInfoCircle,
  IconLetter,
  IconLogout,
  IconPen,
  IconSettings,
  IconTarget,
  IconUiSetting,
  IconUser,
  IconUsersGroupTwoRounded,
} from "icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentType } from "react";
import Button from "st/components/Button";
import { GetApi, SendApi } from "st/constants/api";
import type { NavItemConfig } from "st/constants/Sidebar";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import type { SvgIcon } from "st/icons/icon.types";
import { useUserStore } from "st/store/user";
import { cn } from "st/utils/utils";
import AppearanceSettingsModal from "./AppearanceSettingsModal";
import { logout } from "./AccountMenu";
import {
  MobileBottomNavSheet,
  SheetDivider,
  SheetRow,
  SheetSectionTitle,
} from "./MobileBottomNavSheet";

type BottomNavItem = {
  id: string;
  label: string;
  icon: ComponentType<SvgIcon>;
  href?: string;
  matchPrefixes?: string[];
  kind: "link" | "sales" | "workspace" | "menu";
  showMenuCaret?: boolean;
};

const CRM_MENU_PREFIXES = [
  AllTab.settings.link!,
  AllTab.smsPanel.link!,
  AllTab.tickets.link!,
  AllTab.chatroom.link!,
  AllTab.design.link!,
  AllTab.help.link!,
];

const ACCOUNTING_MENU_PREFIXES = [
  AllTab.settings.link!,
  AllTab.accountingInventory.link!,
  AllTab.accountingDocuments.link!,
  AllTab.tickets.link!,
  AllTab.help.link!,
];

/** RTL: first item is inline-start (right). */
const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  {
    id: "dashboard",
    label: "داشبورد",
    icon: IconHome,
    href: "/dashboard",
    kind: "link",
    matchPrefixes: ["/dashboard"],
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
    icon: IconWorkspaceChair,
    kind: "workspace",
    matchPrefixes: [AllTab.workspaces.link!],
    showMenuCaret: true,
  },
  {
    id: "menu",
    label: "منو",
    icon: IconMenuDots,
    kind: "menu",
    matchPrefixes: CRM_MENU_PREFIXES,
  },
];

const ACCOUNTING_BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  {
    id: "accountingHome",
    label: "داشبورد",
    icon: IconHome,
    href: AllTab.accountingHome.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingHome.link!],
  },
  {
    id: "accountingProducts",
    label: "کالاها",
    icon: IconBox,
    href: AllTab.accountingProducts.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingProducts.link!],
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
    id: "accountingInvoices",
    label: "فاکتورها",
    icon: IconBillCheck,
    href: AllTab.accountingInvoices.link,
    kind: "link",
    matchPrefixes: [AllTab.accountingInvoices.link!],
  },
  {
    id: "menu",
    label: "منو",
    icon: IconMenuDots,
    kind: "menu",
    matchPrefixes: ACCOUNTING_MENU_PREFIXES,
  },
];

const SALES_MENU_ITEMS = [
  {
    id: "opportunities",
    label: "فرصت‌های فروش",
    href: AllTab.Opportunity.link!,
  },
  {
    id: "proformas",
    label: "پیش‌فاکتورها",
    href: AllTab.performaInvoices.link!,
  },
  {
    id: "pricing",
    label: "قیمت‌گذاری",
    href: AllTab.pricing.link!,
  },
];

function IconMenuDots(props: SvgIcon) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <circle cx="12" cy="5" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="12" cy="19" r="1.6" fill="currentColor" />
    </svg>
  );
}

function IconWorkspaceChair(props: SvgIcon) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <path
        d="M8 10.5V8.2A2.2 2.2 0 0 1 10.2 6h3.6A2.2 2.2 0 0 1 16 8.2v2.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.5 11.2h11c.7 0 1.2.6 1.1 1.3l-.5 3.1a1.2 1.2 0 0 1-1.2 1H7.1a1.2 1.2 0 0 1-1.2-1l-.5-3.1c-.1-.7.4-1.3 1.1-1.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 16.6V19M9 20.5h6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const isPrefixActive = (pathname: string, prefixes?: string[]) => {
  if (!prefixes?.length) return false;
  return prefixes.some((prefix) => {
    if (prefix === "/dashboard" || prefix === "/accounting") {
      return pathname === prefix || pathname === `${prefix}/`;
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
};

const workspaceRoleLabel = (workspace: {
  isOwner: boolean;
  role: string;
}) => (workspace.isOwner ? "مالک" : getRoleLabel(workspace.role));

type NavItemButtonProps = {
  item: BottomNavItem;
  active: boolean;
  expanded?: boolean;
  onPress?: () => void;
};

const NavItemVisual = ({
  item,
  active,
}: {
  item: BottomNavItem;
  active: boolean;
}) => {
  const Icon = item.icon;
  return (
    <>
      {active ? (
        <span className="bg-primary-500 absolute inset-x-8x top-0 h-[3px] rounded-full" />
      ) : null}
      <span
        className={cn(
          "flex size-10 items-center justify-center rounded-full",
          active && "bg-surface-brandMuted",
        )}
      >
        <Icon
          width={22}
          height={22}
          color=""
          className={cn(
            "shrink-0",
            active ? "text-font-brand" : "text-font-neutral",
          )}
        />
      </span>
      <span
        className={cn(
          "notif-sm gap-2x flex items-center whitespace-nowrap",
          active ? "text-font-brand" : "text-font-neutral",
        )}
      >
        {item.label}
        {item.showMenuCaret ? (
          <IconAltArrowUp width={10} height={10} color="" />
        ) : null}
      </span>
    </>
  );
};

const NavItemButton = ({
  item,
  active,
  expanded,
  onPress,
}: NavItemButtonProps) => {
  const className =
    "relative flex min-w-0 flex-1 flex-col items-center gap-4x px-4x pt-8x pb-8x outline-none";

  if (item.href && item.kind === "link") {
    return (
      <Link
        href={item.href}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        <NavItemVisual item={item} active={active} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={item.label}
      aria-expanded={item.kind === "link" ? undefined : expanded}
      onClick={onPress}
      className={cn(className, "cursor-pointer")}
    >
      <NavItemVisual item={item} active={active} />
    </button>
  );
};

const DashboardMobileBottomNav = ({ items }: { items?: NavItemConfig[] }) => {
  const pathname = usePathname();
  const router = useRouter();
  const profileRef = useModalRef();
  const appearanceRef = useModalRef();
  const buySubscriptionRef = useModalRef();
  const salesSheetRef = useModalRef();
  const workspaceSheetRef = useModalRef();
  const menuSheetRef = useModalRef();
  const [openSheet, setOpenSheet] = useState<
    "sales" | "workspace" | "menu" | null
  >(null);
  const isAccounting = Boolean(items) || pathname.startsWith("/accounting");
  const navItems = isAccounting
    ? ACCOUNTING_BOTTOM_NAV_ITEMS
    : BOTTOM_NAV_ITEMS;
  const user = useUserStore((s) => s.user);
  const activeWorkspace = user?.activeWorkspace ?? null;
  const { workspaces } = useWorkspaces();
  const syncActiveWorkspace = useSyncActiveWorkspace();
  const canBuySubscription = canAccessWallet(activeWorkspace);

  const { data: subscriptionData } = useApiQuery<CurrentSubscriptionResponse>({
    url: GetApi.currentSubscription.url,
    queryKey: GetApi.currentSubscription.key,
    queryOptions: { enabled: Boolean(activeWorkspace?.id) },
    hasToast: false,
  });
  const activeSubscription = subscriptionData?.data;
  const activePlanTitle = formatSubscriptionPlanTitle(activeSubscription);
  const activeDaysLeft = activeSubscription?.endsAt
    ? getRemainingPlanDays(activeSubscription.endsAt)
    : null;

  const select = useApiMutation({
    url: "",
    method: "POST",
    successMessage: "میزکار با موفقیت انتخاب شد",
    successVariant: "info",
    onSuccess: async () => {
      await syncActiveWorkspace();
      workspaceSheetRef.current.close();
    },
  });

  const closeSheets = () => {
    salesSheetRef.current.close();
    workspaceSheetRef.current.close();
    menuSheetRef.current.close();
  };

  const go = (href: string) => {
    closeSheets();
    router.push(href);
  };

  const activeId =
    navItems.find((item) => isPrefixActive(pathname, item.matchPrefixes))?.id ??
    null;

  const openWorkspace = (workspace: WorkspaceListItem) => {
    const isActive =
      workspace.isActive ||
      (activeWorkspace != null &&
        String(workspace.id) === String(activeWorkspace.id));
    if (isActive) {
      workspaceSheetRef.current.close();
      return;
    }
    select.mutate(undefined, SendApi.selectWorkspace(String(workspace.id)));
  };

  return (
    <>
      <nav
        aria-label="ناوبری موبایل"
        className="border-border-subtle bg-surface-defaultWhite relative z-[110] shrink-0 border-t md:hidden"
      >
        <ul className="flex items-stretch justify-between">
          {navItems.map((item) => {
            const active = (openSheet ?? activeId) === item.id;
            return (
              <li key={item.id} className="flex min-w-0 flex-1">
                <NavItemButton
                  item={item}
                  active={active}
                  expanded={item.kind !== "link" && openSheet === item.kind}
                  onPress={() => {
                    if (item.kind === "sales") salesSheetRef.current.open();
                    if (item.kind === "workspace") {
                      workspaceSheetRef.current.open();
                    }
                    if (item.kind === "menu") menuSheetRef.current.open();
                  }}
                />
              </li>
            );
          })}
        </ul>
      </nav>

      <MobileBottomNavSheet
        ref={salesSheetRef}
        title="فروش"
        onOpenChange={(open) => setOpenSheet(open ? "sales" : null)}
      >
        {SALES_MENU_ITEMS.map((item) => (
          <SheetRow
            key={item.id}
            label={item.label}
            onPress={() => go(item.href)}
            trailing={null}
          />
        ))}
      </MobileBottomNavSheet>

      <MobileBottomNavSheet
        ref={workspaceSheetRef}
        title="میزکار"
        onOpenChange={(open) => setOpenSheet(open ? "workspace" : null)}
      >
        <SheetSectionTitle>میزکارهای من</SheetSectionTitle>
        <ul className="gap-8x flex flex-col">
          {workspaces.map((workspace) => {
            const isActive =
              workspace.isActive ||
              (activeWorkspace != null &&
                String(workspace.id) === String(activeWorkspace.id));
            return (
              <li key={workspace.id}>
                <button
                  type="button"
                  onClick={() => openWorkspace(workspace)}
                  className={cn(
                    "rounded-12r px-12x py-12x gap-8x flex w-full items-center border text-start",
                    isActive
                      ? "border-border-brand bg-surface-brandSubtle"
                      : "border-border-subtle bg-surface-defaultWhite",
                  )}
                >
                  <span className="gap-4x flex min-w-0 flex-1 flex-col">
                    <span className="gap-8x flex items-center">
                      <span className="heading-6 text-font-default truncate">
                        {workspace.name}
                      </span>
                      <span className="body-base text-font-neutral">
                        {workspaceRoleLabel(workspace)}
                      </span>
                    </span>
                    {isActive && (activePlanTitle || activeDaysLeft !== null) ? (
                      <span className="body-base text-font-neutral gap-8x flex items-center">
                        {activePlanTitle ? (
                          <span className="gap-4x flex items-center">
                            <span className="bg-primary-500 size-2 rounded-full" />
                            {activePlanTitle}
                          </span>
                        ) : null}
                        {activeDaysLeft !== null ? (
                          <span>{`${String(activeDaysLeft)} روز باقی‌مانده`}</span>
                        ) : null}
                      </span>
                    ) : null}
                  </span>
                  <IconAltArrowLeft
                    width={16}
                    height={16}
                    color=""
                    className="text-font-neutral shrink-0"
                  />
                </button>
              </li>
            );
          })}
        </ul>
        <Button
          color="primary"
          variant="outlined"
          iconLeft={<IconAdd />}
          className="mt-12x w-full"
          onPress={() => {
            workspaceSheetRef.current.close();
            openWorkspaceForm({ mode: "create" });
          }}
        >
          افزودن میزکار
        </Button>
        <SheetDivider />
        <SheetSectionTitle>حساب کاربری</SheetSectionTitle>
        <SheetRow
          label="پروفایل کاربری"
          icon={IconUser}
          onPress={() => {
            workspaceSheetRef.current.close();
            profileRef.current.open();
          }}
        />
        {canBuySubscription ? (
          <SheetRow
            label="ارتقا / خرید اشتراک"
            icon={IconAltArrowUp}
            onPress={() => {
              if (!activeWorkspace?.id) return;
              workspaceSheetRef.current.close();
              buySubscriptionRef.current.open({
                workspaceId: String(activeWorkspace.id),
              });
            }}
          />
        ) : null}
      </MobileBottomNavSheet>

      <MobileBottomNavSheet
        ref={menuSheetRef}
        title="منو"
        onOpenChange={(open) => setOpenSheet(open ? "menu" : null)}
      >
        <SheetSectionTitle>تنظیمات</SheetSectionTitle>
        <SheetRow
          label="تنظیمات میزکار"
          icon={IconSettings}
          onPress={() => go(AllTab.settings.link!)}
        />
        <SheetRow
          label="تنظیمات ظاهری"
          icon={IconUiSetting}
          onPress={() => {
            menuSheetRef.current.close();
            appearanceRef.current.open();
          }}
        />
        {isAccounting ? (
          <>
            <SheetDivider />
            <SheetSectionTitle>بخش‌های حسابداری</SheetSectionTitle>
            <SheetRow
              label="انبار"
              icon={IconGarage}
              onPress={() => go(AllTab.accountingInventory.link!)}
            />
            <SheetRow
              label="اسناد حسابداری"
              icon={IconDocuments}
              onPress={() => go(AllTab.accountingDocuments.link!)}
            />
            <SheetDivider />
            <SheetRow
              label="پشتیبانی و بازخورد سامانه"
              icon={IconCallChatRounded}
              onPress={() => go(AllTab.tickets.link!)}
            />
          </>
        ) : (
          <>
            <SheetDivider />
            <SheetSectionTitle>ارتباطات</SheetSectionTitle>
            <SheetRow
              label="پنل پیامکی"
              icon={IconLetter}
              onPress={() => go(AllTab.smsPanel.link!)}
            />
            <SheetRow
              label="تیکت‌ها"
              icon={IconCallChatRounded}
              onPress={() => go(AllTab.tickets.link!)}
            />
            <SheetRow
              label="گفتگوها"
              icon={IconChatLine}
              onPress={() => go(AllTab.chatroom.link!)}
            />
            <SheetDivider />
            <SheetRow
              label="صفحه طراحی"
              icon={IconPen}
              onPress={() => go(AllTab.design.link!)}
            />
          </>
        )}
        <SheetDivider />
        <SheetRow
          label="راهنما"
          icon={IconInfoCircle}
          onPress={() => go(AllTab.help.link!)}
        />
        <SheetRow
          label="خروج از حساب"
          icon={IconLogout}
          tone="error"
          trailing={null}
          onPress={() => {
            menuSheetRef.current.close();
            void logout();
          }}
        />
      </MobileBottomNavSheet>

      <UserProfileModal ref={profileRef} />
      <AppearanceSettingsModal ref={appearanceRef} />
      <BuySubscriptionModal ref={buySubscriptionRef} />
    </>
  );
};

export default DashboardMobileBottomNav;
