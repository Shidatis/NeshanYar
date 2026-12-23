import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import type { SmsCampaignStatus } from "@/modules/dashboard/sms-panel/smsCampaign.types";

export type AdminSmsOption = { key: string; label: string };

export type AdminSmsToken = { token: string; label: string };

export type AdminSmsOptionsResponse = {
  data: {
    groups: AdminSmsOption[];
    statuses: AdminSmsOption[];
    tokens: AdminSmsToken[];
  };
};

export type AdminSmsSummaryResponse = {
  data: {
    sentThisMonth: number;
    costThisMonthToman: number | null;
  };
};

export const ADMIN_SMS_GROUPS = [
  "all",
  "newly_registered",
  "trial_active",
  "trial_none",
  "trial_ending_soon",
  "subscription_active",
  "subscription_ending_soon",
  "subscription_expired",
  "never_purchased",
  "inactive_30_days",
  "loyal",
] as const;

export type AdminSmsGroup = (typeof ADMIN_SMS_GROUPS)[number];

export type PreviewAdminSmsAudienceBody = {
  group: string;
  body?: string;
};

export type AdminSmsAudiencePreviewResponse = {
  data: {
    recipientCount: number;
    skippedWithoutPhone: number;
    totalParts: number | null;
    costToman: number | null;
    sampleMessage: string | null;
  };
};

export type CreateAdminSmsCampaignBody = {
  group: string;
  title: string;
  body: string;
  /** ISO; absent = send now */
  scheduledAt?: string;
};

export type AdminSmsCampaignStatus = Extract<
  SmsCampaignStatus,
  "scheduled" | "sending" | "sent" | "partial" | "failed" | "cancelled"
>;

export type AdminSmsCampaign = {
  id: string;
  title: string;
  group: string;
  audienceLabel: string;
  body: string;
  status: AdminSmsCampaignStatus;
  statusLabel: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  costToman: number | null;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type AdminSmsCampaignsResponse = {
  data: {
    items: AdminSmsCampaign[];
    total: number;
    page: number;
    limit: number;
  };
};

export type AdminSmsCampaignRecipient = {
  id: string;
  userId: string | null;
  fullName: string;
  businessName: string;
  phone: string;
  message: string;
  status: string;
  failureReason: string | null;
};

export type AdminSmsCampaignDetailResponse = {
  data: AdminSmsCampaign & {
    recipients: {
      items: AdminSmsCampaignRecipient[];
      total: number;
      page: number;
      limit: number;
    };
  };
};

export type CreateAdminSmsCampaignResponse = AdminSmsCampaignDetailResponse;

export type CancelAdminSmsCampaignResponse = {
  data: { cancelled: boolean };
};

export const ADMIN_SMS_CAMPAIGN_STATUSES: AdminSmsCampaignStatus[] = [
  "scheduled",
  "sending",
  "sent",
  "partial",
  "failed",
  "cancelled",
];

export const toAdminGroupOptions = (
  items: AdminSmsOption[] = [],
): ComboOption[] => items.map(({ key, label }) => ({ id: key, label }));
