import {
  IconBillCheck,
  IconBox,
  IconCallChatRounded,
  IconCashOut,
  IconDocuments,
  IconGarage,
  IconHome,
  IconPen,
  IconInfoCircle,
  IconTarget,
  IconUsersGroupRounded,
  IconUsersGroupTwoRounded,
  IconWalletMoney,
  IconChatLine,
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
  {
    key: "adminLoans",
    icon: IconWalletMoney,
  },
  {
    key: "accountingDashboard",
    icon: IconBillCheck,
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
    key: "loans",
    icon: IconWalletMoney,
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
  {
    key: "chatroom",
    icon: IconChatLine,
  },
  {
    key: "design",
    icon: IconPen,
  },
  {
    key: "accountingDashboard",
    icon: IconWalletMoney,
  },
];

export const UserSupportNavConfig: NavItemConfig[] = [
  { key: "help", icon: IconInfoCircle },
];

export const AccountingNavConfig: NavItemConfig[] = [
  {
    key: "accountingHome",
    icon: IconHome,
  },
  {
    key: "accountingUsers",
    icon: IconUsersGroupRounded,
  },
  {
    key: "accountingParties",
    icon: IconUsersGroupTwoRounded,
  },
  {
    key: "accountingProducts",
    icon: IconBox,
  },
  {
    key: "accountingFund",
    icon: IconCashOut,
  },
  {
    key: "accountingInvoices",
    icon: IconBillCheck,
  },
  {
    key: "accountingInventory",
    icon: IconGarage,
  },
  {
    key: "accountingDocuments",
    icon: IconDocuments,
  },
  {
    key: "switchToUser",
    icon: IconHome,
  },
];
