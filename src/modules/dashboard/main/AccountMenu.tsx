"use client";

import { IconAltArrowUp, IconLogout, IconUser } from "icons";
import Button from "st/components/Button";
import ActionMenu from "st/components/ActionMenu";
import { SendApi } from "st/constants/api";
import { api } from "st/lib/api";
import { useUserStore } from "st/store/user";

async function logout() {
  try {
    await api(SendApi.logout, { method: "POST" });
  } catch {
    // Local session is cleared either way.
  }

  useUserStore.getState().clearUser();
  window.location.assign("/login");
}

const AccountMenu = () => {
  return (
    <ActionMenu
      ariaLabel="حساب کاربری"
      trigger={
        <Button
          iconLeft={<IconUser />}
          color="primary"
          aria-label="حساب کاربری"
          shape="rounded"
        />
      }
      items={[
        { id: "upgrade", label: "ارتقاء حساب", icon: IconAltArrowUp },
        { id: "profile", label: "پروفایل کاربری", icon: IconUser },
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
  );
};

export default AccountMenu;
