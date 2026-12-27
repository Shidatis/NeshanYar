import {
  IconBillCheck,
  IconBox,
  IconCallChatRounded,
  IconCashOut,
  IconDocuments,
  IconGarage,
  IconHandHeart,
  IconHome,
  IconPen,
  IconInfoCircle,
  IconLetter,
  IconTarget,
  IconUsersGroupRounded,
  IconUsersGroupTwoRounded,
  IconWalletMoney,
  IconChatLine,
  IconRefresh,
  IconPulse,
  IconStarsMinimalistic,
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
    children: ["adminBlog", "adminBlogCategory", "adminFaqs", "adminMedia"],
  },
  {
    key: "adminConnect",
    icon: IconCallChatRounded,
    children: [
      "adminSmsPanel",
      "adminTickets",
      "adminContactUs",
      "adminSmsMessages",
    ],
  },
  {
    key: "adminProactiveSupport",
    icon: IconHandHeart,
    children: [
      "adminProactiveSupportDashboard",
      "adminProactiveSupportSignals",
      "adminProactiveSupportErrors",
      "adminProactiveSupportUsers",
      "adminProactiveSupportActivity",
      "adminProactiveSupportManage",
    ],
  },
  {
    key: "adminLoans",
    icon: IconWalletMoney,
  },
  {
    key: "adminConsumption",
    icon: IconRefresh,
  },
  {
    key: "adminUserConsumption",
    icon: IconPulse,
  },
  {
    key: "adminDocuments",
    icon: IconDocuments,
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
    key: "smsPanel",
    icon: IconLetter,
  },
  {
    key: "tickets",
    icon: IconCallChatRounded,
  },
  {
    key: "chatroom",
    icon: IconChatLine,
  },
  {
    key: "design",
    icon: IconPen,
  },
  ...(process.env.NODE_ENV === "development"
    ? [{ key: "personalAssistant" as const, icon: IconStarsMinimalistic }]
    : []),
  {
    key: "reportAssistant",
    icon: IconStarsMinimalistic,
  },
  {
    key: "help",
    icon: IconInfoCircle,
  },
];

export const AccountingNavConfig: NavItemConfig[] = [
  {
    key: "accountingDashboard",
    icon: IconHome,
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
];
