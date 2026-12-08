"use client";

import { IconAltArrowUp } from "icons";
import { usePathname, useRouter } from "next/navigation";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { canAccessAdminPanel } from "st/lib/auth-redirect";
import { useUserStore } from "st/store/user";
import { getNavLink } from "st/utils/navigation";
import { cn } from "st/utils/utils";
import {
  getCurrentPanel,
  getPanelSwitchItems,
  PANEL_META,
} from "./panelSwitch";

const PanelSwitchCombo = ({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const role = useUserStore((s) => s.user?.role);
  const isAdminUser = canAccessAdminPanel(role);
  const current = getCurrentPanel(pathname);
  const currentMeta = PANEL_META[current];
  const CurrentIcon = currentMeta.icon;
  const switchItems = getPanelSwitchItems(pathname, isAdminUser);

  if (switchItems.length === 0) return null;

  return (
    <ActionMenu
      ariaLabel="تعویض پنل"
      placement="top"
      className="min-w-[max(10rem,var(--trigger-width))]"
      trigger={
        <Button
          variant="outlined"
          color="secondary"
          position="between"
          aria-label={`پنل: ${currentMeta.label}`}
          title={collapsed ? `پنل: ${currentMeta.label}` : undefined}
          className={cn("w-full", collapsed && "px-0!")}
          iconLeft={
            collapsed ? undefined : (
              <IconAltArrowUp width={16} height={16} className="shrink-0" />
            )
          }
          icon={
            collapsed ? (
              <CurrentIcon width={20} height={20} className="shrink-0" />
            ) : undefined
          }
          iconOnly={collapsed}
        >
          {collapsed ? null : (
            <span className="truncate text-start">{`پنل: ${currentMeta.label}`}</span>
          )}
        </Button>
      }
      items={switchItems.map(({ key, icon }) => ({
        id: key,
        label: AllTab[key].label,
        icon,
        onAction: () => {
          const href = getNavLink(key);
          if (href) router.push(href);
          onNavigate?.();
        },
      }))}
    />
  );
};

export default PanelSwitchCombo;
