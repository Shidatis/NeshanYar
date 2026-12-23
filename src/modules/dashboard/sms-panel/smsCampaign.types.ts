import type { IBadgeColor } from "st/components/Badge";
import { formatNumber } from "st/utils/parser";

export type SmsOption = { key: string; label: string };

export type SmsToken = { token: string; label: string };

export const toDisplayToken = ({ label }: SmsToken) => `{${label.trim()}}`;

export const toApiMessage = (message: string, tokens: SmsToken[]) =>
  tokens.reduce(
    (text, item) => text.split(toDisplayToken(item)).join(item.token),
    message,
  );

export const toDisplayMessage = (message: string, tokens: SmsToken[]) =>
  tokens.reduce(
    (text, item) => text.split(item.token).join(toDisplayToken(item)),
    message,
  );

export type SmsOptionsResponse = {
  data: {
    groups: SmsOption[];
    customerStatuses: SmsOption[];
    tokens: SmsToken[];
  };
};

export type SmsSummaryResponse = {
  data: {
    sentThisMonth: number;
    costThisMonthToman: number | null;
    creditToman: number | null;
    subscriptionSmsParts: number;
    purchasedSmsParts: number;
    smsCreditParts: number;
  };
};

export const MANUAL_GROUP = "manual";

export type SmsAudienceBody = {
  group: string;
  customerStatus?: string;
  /** Only for the manual group */
  customerIds?: string[];
};

/** POST /sms-marketing/campaigns/preview — body optional; parts/cost need text */
export type SmsAudiencePreviewBody = SmsAudienceBody & {
  body?: string;
};

/** POST /sms-marketing/campaigns/preview */
export type SmsAudiencePreviewResponse = {
  data: {
    recipientCount: number;
    /** Customers without a valid mobile number */
    skippedWithoutPhone: number;
    /** Sum of parts across recipients; null when body is absent */
    totalParts: number | null;
    /** Approximate send cost in toman; null when body is absent */
    costToman: number | null;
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
  | "pending_review"
  | "scheduled"
  | "sending"
  | "sent"
  | "partial"
  | "failed"
  | "rejected"
  | "cancelled";

/** Item of GET /sms-marketing/campaigns */
export type SmsCampaign = {
  id: string;
  title: string;
  group: string;
  audienceLabel: string;
  body: string;
  status: SmsCampaignStatus;
  statusLabel: string;
  rejectionReason: string | null;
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
  pending_review: "warning",
  scheduled: "info",
  sending: "warning",
  sent: "success",
  partial: "accent",
  failed: "error",
  rejected: "error",
  cancelled: "neutral",
};

/** Status filter options only; rows show the backend `statusLabel` */
export const SMS_CAMPAIGN_STATUS_LABELS: Record<SmsCampaignStatus, string> = {
  pending_review: "در انتظار تایید",
  scheduled: "زمان‌بندی شده",
  sending: "در حال ارسال",
  sent: "ارسال شده",
  partial: "ارسال ناقص",
  failed: "ناموفق",
  rejected: "رد شده",
  cancelled: "لغو شده",
};

/** `null` cost → «—» */
export const formatCost = (cost: number | null) =>
  cost == null ? "—" : `${formatNumber(cost)} تومان`;
