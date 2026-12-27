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
  accountingDashboard: {
    label: "حسابداری",
    link: "/accounting",
  },
  accountingHome: {
    label: "داشبورد",
    link: "/accounting",
  },
  accountingUsers: {
    label: "کاربران سیستم",
    link: "/accounting/users",
  },
  accountingParties: {
    label: "اشخاص و طرف‌حساب‌ها",
    link: "/accounting/parties",
  },
  accountingProducts: {
    label: "کالاها و خدمات",
    link: "/accounting/products",
  },
  accountingFund: {
    label: "صندوق و بانک",
    link: "/accounting/fund",
  },
  accountingInventory: {
    label: "انبار",
    link: "/accounting/inventory",
  },
  accountingInvoices: {
    label: "فاکتورها",
    link: "/accounting/invoices",
  },
  accountingDocuments: {
    label: "اسناد حسابداری",
    link: "/accounting/journal",
  },

  settings: {
    label: "تنظیمات",
    link: "/dashboard/settings",
  },
  workspaces: {
    label: "مدیریت میزکارها",
    link: "/dashboard/workspaces",
  },
  help: {
    label: "راهنما",
    link: "/dashboard/help",
  },
  customers: {
    label: "مشتریان",
    link: "/dashboard/customers",
  },
  customerDetail: {
    label: "جزئیات مشتری",
    link: (id: string) => `/dashboard/customers/${id}`,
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
  chatroom: {
    label: "گفتگو‌ها",
    link: "/dashboard/chat",
  },
  design: {
    label: "صفحه طراحی",
    link: "/dashboard/design",
  },
  personalAssistant: {
    label: "دستیار شخصی",
    link: "/dashboard/assistant",
  },
  reportAssistant: {
    label: "دستیار گزارش",
    link: "/dashboard/report-assistant",
  },
  loans: {
    label: "وام",
    link: "/dashboard/loans",
  },
  financialTransactions: {
    label: "تراکنش‌های مالی",
    link: "/dashboard/financial-transactions",
  },
  adminDashboard: {
    label: "داشبورد",
    link: "/admin",
  },
  adminUsers: {
    label: "کاربران",
    link: "/admin/users",
  },
  siteContent: {
    label: "محتوای سایت",
  },
  adminBlog: {
    label: "مدیریت مقالات",
    link: "/admin/blog",
  },
  adminBlogForm: {
    label: "جزئیات مقاله",
    link: (id?: string) =>
      id ? `/admin/blog/form?id=${id}` : `/admin/blog/form`,
  },
  adminBlogCategory: {
    label: "دسته‌بندی‌ها",
    link: "/admin/blog/category",
  },
  adminFaqs: {
    label: "سوالات متداول",
    link: "/admin/faqs",
  },
  adminTickets: {
    label: "تیکت‌ها",
    link: "/admin/tickets",
  },
  adminTicketDetail: {
    label: "جزئیات تیکت",
    link: (id: string | number) => `/admin/tickets/${id}`,
  },
  adminConnect: {
    label: "ارتباط",
  },
  adminSmsPanel: {
    label: "پنل پیامکی",
    link: "/admin/sms-panel",
  },
  adminContactUs: {
    label: "درخواست‌های تماس با ما",
    link: "/admin/contact-us",
  },
  adminSmsMessages: {
    label: "مدیریت پیام‌ها",
    link: "/admin/sms-messages",
  },
  adminProactiveSupport: {
    label: "پشتیبانی پیش‌دستانه",
  },
  adminProactiveSupportDashboard: {
    label: "نگاه فوری",
    link: "/admin/proactive-support/dashboard",
  },
  adminProactiveSupportSignals: {
    label: "همه سیگنال‌ها",
    link: "/admin/proactive-support/signals",
  },
  adminProactiveSupportErrors: {
    label: "خطاهای ثبت شده",
    link: "/admin/proactive-support/errors",
  },
  adminProactiveSupportUsers: {
    label: "کاربران",
    link: "/admin/proactive-support/users",
  },
  adminProactiveSupportActivity: {
    label: "لاگ فعالیت‌ها",
    link: "/admin/proactive-support/activity",
  },
  adminProactiveSupportManage: {
    label: "مدیریت سیگنال‌ها و خطاها",
    link: "/admin/proactive-support/manage",
  },
  adminLoans: {
    label: "مدیریت وام‌ها",
    link: "/admin/loan-management",
  },
  adminDocuments: {
    label: "مدارک تابلوسازان",
    link: "/admin/documents",
  },
  adminConsumption: {
    label: "مدیریت مصرف",
    link: "/admin/consumption",
  },
  adminUserConsumption: {
    label: "پایش مصرف کاربران",
    link: "/admin/user-consumption",
  },
  adminSettings: {
    label: "تنظیمات",
    link: "/admin/settings",
  },
  adminMedia: {
    label: "رسانه",
    link: "/admin/media-center",
  },
  // Sidebar switch between the user and admin dashboards
  switchToAdmin: {
    label: "پنل مدیریت",
    link: "/admin",
  },
  switchToUser: {
    label: "داشبورد کاربری",
    link: "/dashboard",
  },

  // Public site (app/(public)) and auth pages
  home: {
    label: "خانه",
    link: "/",
  },
  features: {
    label: "امکانات تابلویار",
    link: "/features",
  },
  about: {
    label: "درباره ما",
    link: "/about-us",
  },
  contact: {
    label: "تماس با ما",
    link: "/contact-us",
  },
  blog: {
    label: "مقالات",
    link: "/blogs",
  },
  faq: {
    label: "سوالات متداول",
    link: "/faq",
  },
  privacy: {
    label: "حریم خصوصی",
    link: "/privacy",
  },
  buySubscription: {
    label: "خرید اشتراک",
    link: "/plans",
  },
  enterPlatform: {
    label: "ورود به پلتفرم",
    link: "/dashboard",
  },
  login: {
    label: "ورود",
    link: "/login",
  },
  signUp: {
    label: "ثبت‌نام",
    link: "/sign-up",
  },
  forgetPassword: {
    label: "بازیابی رمز عبور",
    link: "/forget-password",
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
