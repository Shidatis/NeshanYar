import type { IBadgeColor } from "st/components/Badge";
import { formatNumber } from "st/utils/parser";

/* Responses are assumed wrapped in `data` like the other endpoints. */

export type SmsOption = { key: string; label: string };
/** e.g. `{ token: "{{customerName}}", label: "نام مشتری" }` */
export type SmsToken = { token: string; label: string };

/** GET /sms-marketing/options */
export type SmsOptionsResponse = {
  data: {
    groups: SmsOption[];
    customerStatuses: SmsOption[];
    tokens: SmsToken[];
  };
};

/** GET /sms-marketing/summary */
export type SmsSummaryResponse = {
  data: {
    sentThisMonth: number;
    costThisMonthToman: number | null;
    creditToman: number | null;
  };
};

/** Group key whose recipients are picked one by one (`customerIds`) */
export const MANUAL_GROUP = "manual";

export type SmsAudienceBody = {
  group: string;
  customerStatus?: string;
  /** Only for the manual group */
  customerIds?: string[];
};

/** POST /sms-marketing/campaigns/preview */
export type SmsAudiencePreviewResponse = {
  data: {
    recipientCount: number;
    /** Customers without a valid mobile number */
    skippedWithoutPhone: number;
  };
};

/** POST /sms-marketing/campaigns */
export type CreateSmsCampaignBody = SmsAudienceBody & {
  title: string;
  body?: string;
  /** ISO; absent = send now */
  scheduledAt?: string;
};

export type SmsCampaignStatus =
  "scheduled" | "sending" | "sent" | "partial" | "failed";

/** Item of GET /sms-marketing/campaigns */
export type SmsCampaign = {
  id: string;
  title: string;
  group: string;
  audienceLabel: string;
  body: string;
  status: SmsCampaignStatus;
  statusLabel: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  costToman: number | null;
  scheduledAt: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type SmsCampaignsResponse = {
  data: { items: SmsCampaign[]; total: number; page: number; limit: number };
};

export type SmsCampaignRecipient = {
  id: string;
  customerId: string;
  fullName: string;
  phone: string;
  message: string;
  status: "pending" | "sent" | "failed";
  failureReason: string | null;
};

/** GET /sms-marketing/campaigns/{id} */
export type SmsCampaignDetailResponse = {
  data: SmsCampaign & {
    recipients: {
      items: SmsCampaignRecipient[];
      total: number;
      page: number;
      limit: number;
    };
  };
};

export const SMS_CAMPAIGN_STATUS_COLORS: Record<
  SmsCampaignStatus,
  IBadgeColor
> = {
  scheduled: "info",
  sending: "warning",
  sent: "success",
  partial: "accent",
  failed: "error",
};

/** Status filter options only; rows show the backend `statusLabel` */
export const SMS_CAMPAIGN_STATUS_LABELS: Record<SmsCampaignStatus, string> = {
  scheduled: "زمان‌بندی شده",
  sending: "در حال ارسال",
  sent: "ارسال شده",
  partial: "ارسال ناقص",
  failed: "ناموفق",
};

/** `null` cost → «—» */
export const formatCost = (cost: number | null) =>
  cost == null ? "—" : `${formatNumber(cost)} تومان`;
