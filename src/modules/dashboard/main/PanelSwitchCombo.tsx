"use client";

import { IconAltArrowDown } from "icons";
import { usePathname, useRouter } from "next/navigation";
import ActionMenu from "st/components/ActionMenu";
import Button from "st/components/Button";
import { sidebarToneFromPath } from "st/components/Navigation/sidebar/styles";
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
  placement = "top",
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
  placement?: "top" | "bottom";
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const role = useUserStore((s) => s.user?.role);
  const isAdminUser = canAccessAdminPanel(role);
  const current = getCurrentPanel(pathname);
  const currentMeta = PANEL_META[current];
  const CurrentIcon = currentMeta.icon;
  const switchItems = getPanelSwitchItems(pathname, isAdminUser);
  const tone = sidebarToneFromPath(pathname);

  if (switchItems.length === 0) return null;

  return (
    <ActionMenu
      ariaLabel="تعویض پنل"
      placement={placement}
      className={cn(
        "sidebar-panel-switch-menu min-w-[max(10rem,var(--trigger-width))]",
        `sidebar-tone-${tone}`,
      )}
      trigger={
        <Button
          aria-label={`پنل: ${currentMeta.label}`}
          title={collapsed ? `پنل: ${currentMeta.label}` : undefined}
          className={cn(
            "sidebar-panel-switch heading-b6",
            collapsed && "sidebar-panel-switch-collapsed",
          )}
          position={collapsed ? "center" : "between"}
          iconLeft={
            <span className="sidebar-panel-switch-caret" aria-hidden>
              <IconAltArrowDown
                width={16}
                height={16}
                className="sidebar-panel-switch-arrow shrink-0"
              />
            </span>
          }
        >
          {collapsed ? (
            <CurrentIcon width={18} height={18} className="shrink-0" />
          ) : (
            <span className="min-w-0 truncate text-start">{`پنل: ${currentMeta.label}`}</span>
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
