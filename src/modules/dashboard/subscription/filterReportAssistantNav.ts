import type { NavItemConfig } from "st/constants/Sidebar";

export const filterReportAssistantNav = (
  navItems: NavItemConfig[],
  canAccess: boolean,
): NavItemConfig[] => {
  if (canAccess) return navItems;
  return navItems.filter((item) => item.key !== "reportAssistant");
};
