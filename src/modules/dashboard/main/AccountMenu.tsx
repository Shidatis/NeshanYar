"use client";

import UserProfileModal from "@/components/modals/UserProfileModal";
import { clearAllRecents } from "@/modules/dashboard/main/commandPalette/paletteUtils";
import { openWorkspaceManagement } from "@/modules/dashboard/workspace/openWorkspaceManagement";
import {
  IconAltArrowUp,
  IconLogout,
  IconRefresh,
  IconSettings,
  IconUser,
} from "icons";
import { useRouter } from "next/navigation";
import ActionMenu, {
  type ActionMenuItem,
  type ActionMenuProps,
} from "st/components/ActionMenu";
import Button from "st/components/Button";
import { SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { api } from "st/lib/api";
import { useUserStore } from "st/store/user";
import { cn } from "st/utils/utils";

export async function logout() {
  try {
    await api(SendApi.logout, { method: "POST" });
  } catch {
    // Local session is cleared either way.
  }

  useUserStore.getState().clearUser();
  clearAllRecents();
  window.location.assign("/login");
}

export const ACCOUNT_MENU_ITEMS: (ActionMenuItem & { href?: string })[] = [
  { id: "upgrade", label: "ارتقاء حساب", icon: IconAltArrowUp },
  { id: "profile", label: "پروفایل کاربری", icon: IconUser },
  {
    id: "workspace",
    label: "تغییر / افزودن میزکار",
    icon: IconRefresh,
    onAction: () => openWorkspaceManagement(),
  },
  {
    id: "settings",
    label: AllTab.settings.label,
    icon: IconSettings,
    href: AllTab.settings.link,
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
];

type AccountMenuProps = {
  className?: string;
  placement?: ActionMenuProps["placement"];
};

const AccountMenu = ({ className, placement }: AccountMenuProps) => {
  const router = useRouter();
  const workspaceName = useUserStore(
    (s) => s.user?.activeWorkspace?.name ?? "اصلی",
  );
  const profileRef = useModalRef();

  const items = ACCOUNT_MENU_ITEMS.map(({ href, ...item }) => {
    if (item.id === "profile") {
      return { ...item, onAction: () => profileRef.current.open() };
    }
    return href ? { ...item, onAction: () => router.push(href) } : item;
  });

  return (
    <>
      <ActionMenu
        ariaLabel="منوی میزکار"
        placement={placement}
        trigger={
          <Button
            color="secondary"
            iconRight={<IconUser />}
            className={cn("whitespace-nowrap", className)}
            variant="outlined"
          >
            {`میزکار ( ${workspaceName} )`}
          </Button>
        }
        items={items}
      />
      <UserProfileModal ref={profileRef} />
    </>
  );
};

export default AccountMenu;
