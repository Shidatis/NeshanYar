"use client";

import { clearAllRecents } from "@/modules/dashboard/main/commandPalette/paletteUtils";
import { IconUser } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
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

type AccountMenuProps = {
  className?: string;
};

const AccountMenu = ({ className }: AccountMenuProps) => {
  const router = useRouter();
  const workspaceName = useUserStore(
    (s) => s.user?.activeWorkspace?.name ?? "انتخاب نشده",
  );

  return (
    <Button
      color="secondary"
      iconRight={<IconUser />}
      className={cn("whitespace-nowrap", className)}
      variant="outlined"
      onPress={() => router.push(AllTab.workspaces.link)}
    >
      {`میزکار ( ${workspaceName} )`}
    </Button>
  );
};

export default AccountMenu;
