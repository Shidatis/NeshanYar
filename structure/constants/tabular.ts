import type { AccessRule } from "st/access";

export type ITab = Record<
  string,
  {
    label: string;
    link?: string | ((...ids: (string | number)[]) => string);
    isReferLink?: boolean;
    /**
     * Wang: `{ permission: "AdminUsers" }` (was `permKey`)
     * Fooladbam: `{ attributes: { accountType: "skilled" } }`
     * Fooladbam roles: `{ roles: { any: ["admin", "writer"] } }`
     */
    access?: AccessRule;
  }
>;

export const AllTab = {
  dashboard: {
    label: "داشبورد",
    link: "/dashboard",
  },
  settings: {
    label: "تنظیمات",
    link: "/dashboard/settings",
  },
  help: {
    label: "راهنما",
    link: "/dashboard/help",
  },
  customers: {
    label: "مشتریان",
    link: "/dashboard/customers",
  },
  registerOrder: {
    label: "فروش",
  },
  Opportunity: {
    label: "فرصت فروش",
    link: "/dashboard/opportunity",
  },
  opportunityDetail: {
    label: "جزئیات فرصت فروش",
    link: (id: string | number) => `/dashboard/opportunity/${id}`,
  },
  opportunityActionDetail: {
    label: "جزئیات اقدام",
    link: (id: string | number, actionId: string | number) =>
      `/dashboard/opportunity/${id}/actions/${actionId}`,
  },
  pricing: {
    label: "قیمت‌گذاری",
    link: "/dashboard/pricing",
  },
  performaInvoices: {
    label: "پیش‌فاکتورها",
    link: "/dashboard/performa-invoices",
  },
  performaInvoicesForm: {
    label: "فرم پیش‌فاکتور",
    link: "/dashboard/performa-invoices/form",
  },
  performaInvoiceDetail: {
    label: "مشاهده پیش‌فاکتور",
    link: (id: string | number) => `/dashboard/performa-invoices/${id}`,
  },
  communication: {
    label: "ارتباط",
  },
  smsPanel: {
    label: "پنل پیامکی",
    link: "/dashboard/sms-panel",
  },
  tickets: {
    label: "تیکت‌ها",
    link: "/dashboard/tickets",
  },
  ticketDetail: {
    label: "جزئیات تیکت",
    link: (id: string | number) => `/dashboard/tickets/${id}`,
  },
} satisfies ITab;

export type TabKey = keyof typeof AllTab extends never
  ? string
  : keyof typeof AllTab;

export function getTabLink(
  key: TabKey,
  tabs: ITab = AllTab,
): string | undefined {
  const link = tabs[key]?.link;
  return typeof link === "string" ? link : undefined;
}
