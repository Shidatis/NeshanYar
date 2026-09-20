import type { ComponentType } from "react";
import type { TabKey } from "st/constants/tabular";
import { SvgIcon } from "st/icons/icon.types";

export interface NavItemConfig {
  key: TabKey;
  icon?: ComponentType<SvgIcon>;
  children?: TabKey[];
}

export const adminNavConfig: NavItemConfig[] = [];

export const UserNavConfig: NavItemConfig[] = [];
