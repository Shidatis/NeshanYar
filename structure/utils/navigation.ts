import { evaluateAccess } from "st/access";
import type { NavItemConfig } from "st/constants/Sidebar";
import { ACCESS_CONFIG } from "st/constants/access";
import { AllTab, getTabLink, type ITab, type TabKey } from "st/constants/tabular";
import type { User } from "st/store/user";

const EXACT_MATCH_LINKS = new Set(["/admin", "/dashboard"]);

export function isPathActive(pathname: string, link?: string) {
  if (typeof link !== "string") return false;
  if (EXACT_MATCH_LINKS.has(link)) return pathname === link;
  return pathname === link || pathname.startsWith(`${link}/`);
}

export const flattenNavKeys = (navItems: NavItemConfig[]): TabKey[] =>
  navItems.flatMap((item) => [item.key, ...(item.children ?? [])]);

export const getNavLink = (
  key: TabKey,
  tabs: ITab = AllTab,
): string | undefined => getTabLink(key, tabs);

/** Longest matching path for the active nav item. */
export function getActiveTabKey(
  pathname: string,
  navConfig: NavItemConfig[],
  tabs: ITab = AllTab,
): TabKey | null {
  const keys = flattenNavKeys(navConfig);
  const withLinks = keys
    .map((key) => ({ key, link: getNavLink(key, tabs) }))
    .filter(
      (item): item is { key: TabKey; link: string } =>
        typeof item.link === "string",
    )
    .sort((a, b) => b.link.length - a.link.length);

  for (const { key, link } of withLinks) {
    if (isPathActive(pathname, link)) return key;
  }

  return null;
}

export const getSelectedNavKey = (
  pathname: string,
  navItems: NavItemConfig[],
  tabs: ITab = AllTab,
): TabKey => {
  const keys = flattenNavKeys(navItems);
  return getActiveTabKey(pathname, navItems, tabs) ?? keys[0]!;
};

/** Parent key that should start expanded. */
export function findInitialOpenKey(
  pathname: string,
  navConfig: NavItemConfig[],
  tabs: ITab = AllTab,
): TabKey | null {
  for (const item of navConfig) {
    if (!item.children?.length) continue;
    for (const childKey of item.children) {
      const link = getTabLink(childKey, tabs);
      if (isPathActive(pathname, link)) return item.key;
    }
  }
  return null;
}

export const filterNavByAccess = (
  navItems: NavItemConfig[],
  tabs: ITab = AllTab,
  user: User | null | undefined,
): NavItemConfig[] => {
  const subject = ACCESS_CONFIG.resolveSubject(user);

  const hasAccess = (key: TabKey) => {
    const tab = tabs[key];
    if (!tab) return false;
    return evaluateAccess(subject, tab.access);
  };

  return navItems.reduce<NavItemConfig[]>((result, item) => {
    if (!hasAccess(item.key)) return result;

    if (item.children?.length) {
      const visibleChildren = item.children.filter(hasAccess);

      if (visibleChildren.length > 0) {
        result.push({
          ...item,
          children: visibleChildren,
        });
      }

      return result;
    }

    result.push(item);
    return result;
  }, []);
};

/** @deprecated Use filterNavByAccess */
export const filterNavByPermission = filterNavByAccess;
