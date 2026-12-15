import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { IBadgeColor } from "st/components/Badge";

export type ContactUsSubject =
  | "technical_support"
  | "sales_subscription"
  | "sign_pricing"
  | "loan_credit"
  | "account_access"
  | "bug_report"
  | "suggestion"
  | "other";

export type AdminContactUsItem = {
  id: string;
  fullName: string;
  phone: string;
  subject: ContactUsSubject | string;
  subjectLabel: string;
  body: string;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
};

export type AdminContactUsListResponse = {
  data: {
    total: number;
    page: number;
    limit: number;
    items: AdminContactUsItem[];
    unreadCount: number;
  };
};

export const CONTACT_US_SUBJECT_OPTIONS: ComboOption[] = [
  { id: "technical_support", label: "پشتیبانی فنی" },
  { id: "sales_subscription", label: "فروش و اشتراک" },
  { id: "sign_pricing", label: "محاسبه قیمت تابلو" },
  { id: "loan_credit", label: "وام و اعتبار" },
  { id: "account_access", label: "حساب کاربری و ورود" },
  { id: "bug_report", label: "گزارش خطا" },
  { id: "suggestion", label: "پیشنهاد بهبود" },
  { id: "other", label: "سایر" },
];

export const CONTACT_US_READ_STATUS = {
  unread: {
    value: "false",
    label: "نیازمند تماس",
    color: "error" as IBadgeColor,
  },
  read: {
    value: "true",
    label: "تماس گرفته شد",
    color: "success" as IBadgeColor,
  },
} as const;

export const getContactUsStatusMeta = (isRead: boolean) =>
  isRead ? CONTACT_US_READ_STATUS.read : CONTACT_US_READ_STATUS.unread;
