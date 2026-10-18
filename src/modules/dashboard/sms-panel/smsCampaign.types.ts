import type { IBadgeColor } from "st/components/Badge";
import { formatNumber } from "st/utils/parser";

export type SmsCampaignStatus = "completed" | "sending" | "canceled" | "scheduled";

export type SmsCampaign = {
  id: string;
  name: string;
  audience: string;
  audienceCount: number;
  createdAt: string;
  sentAt: string | null;
  status: SmsCampaignStatus;
  cost: number;
  message: string;
};

export type SmsCampaignsResponse = {
  data: { items: SmsCampaign[]; total: number };
};

export type SmsCampaignDraft = Pick<
  SmsCampaign,
  "name" | "audience" | "audienceCount" | "message"
> & { scheduledAt?: string };

/** How a send-now campaign ends */
export type SmsSendResult = Extract<SmsCampaignStatus, "completed" | "canceled">;

export const SMS_CAMPAIGN_STATUS_META: Record<
  SmsCampaignStatus,
  { label: string; color: IBadgeColor }
> = {
  completed: { label: "تکمیل شده", color: "success" },
  sending: { label: "در حال ارسال", color: "warning" },
  canceled: { label: "لغو شده", color: "error" },
  scheduled: { label: "زمان‌بندی شده", color: "info" },
};

export const formatAudience = ({
  audience,
  audienceCount,
}: Pick<SmsCampaign, "audience" | "audienceCount">) =>
  `${audience} ( ${formatNumber(audienceCount)} نفر )`;
