import {
  IconHome,
  IconInfoCircle,
  IconSettings,
  IconUsersGroupTwoRounded,
} from "icons";
import type { ComponentType } from "react";
import type { TabKey } from "st/constants/tabular";
import { SvgIcon } from "st/icons/icon.types";

export interface NavItemConfig {
  key: TabKey;
  icon?: ComponentType<SvgIcon>;
  children?: TabKey[];
}

export const adminNavConfig: NavItemConfig[] = [
  {
    key: "dashboard",
    icon: IconHome,
    children: ["overview", "analytics"],
  },
  {
    key: "customers",
    icon: IconUsersGroupTwoRounded,
  },
  {
    key: "settings",
    icon: IconSettings,
  },
  {
    key: "help",
    icon: IconInfoCircle,
  },
];

export const UserNavConfig: NavItemConfig[] = [];
