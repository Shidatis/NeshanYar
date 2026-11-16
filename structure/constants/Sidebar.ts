import {
  IconCallChatRounded,
  IconDocuments,
  IconHome,
  IconPen,
  // IconInfoCircle,
  // IconSettings,
  IconTarget,
  IconUsersGroupRounded,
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
    key: "adminDashboard",
    icon: IconHome,
  },
  {
    key: "adminUsers",
    icon: IconUsersGroupRounded,
  },
  {
    key: "siteContent",
    icon: IconDocuments,
    children: ["adminBlog", "adminBlogCategory", "adminFaqs"],
  },
  {
    key: "adminConnect",
    icon: IconCallChatRounded,
    children: ["adminSmsPanel", "adminTickets"],
  },
];

export const UserNavConfig: NavItemConfig[] = [
  {
    key: "dashboard",
    icon: IconHome,
  },
  {
    key: "customers",
    icon: IconUsersGroupTwoRounded,
  },
  {
    key: "registerOrder",
    icon: IconTarget,
    children: ["Opportunity", "pricing", "performaInvoices"],
  },
  {
    key: "communication",
    icon: IconCallChatRounded,
    children: ["smsPanel", "tickets"],
  },
  // {
  //   key: "settings",
  //   icon: IconSettings,
  // },
  // {
  //   key: "help",
  //   icon: IconInfoCircle,
  // },
  {
    key: "design",
    icon: IconPen,
  },
];
