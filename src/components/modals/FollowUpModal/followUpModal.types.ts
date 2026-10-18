import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

/** Payload of `ref.current.open()`. */
export type FollowUpPayload = {
  actionTitle: string;
  opportunityId: string;
  opportunityTitle: string;
  /** ISO datetime */
  dueAt: string;
};

export type FollowUpScreen =
  | "detail"
  | "result"
  | "nextAction"
  | "reschedule"
  | "awaitCustomer"
  | "proformaList"
  | "proformaDetail"
  | "sendProforma"
  | "changePhone"
  | "sendSuccess"
  | "convert"
  | "congrats"
  | "closeOpportunity";

export type ProformaSendChannel =
  | "bale"
  | "rubika"
  | "telegram"
  | "eitaa"
  | "whatsapp"
  | "sms";

export type FollowUpProformaItem = {
  id: string;
  title: string;
  quantity: number;
  amountToman: number;
};

export type FollowUpProforma = {
  id: string;
  code: string;
  version: number;
  amountToman: number;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  expiresAt: string;
  isFinal: boolean;
  paymentStatusLabel: string;
  items: FollowUpProformaItem[];
  description?: string;
  /** Public link of the proforma; absolute, or a path resolved against the current origin. */
  shareUrl: string;
};

/** Opportunity data the modal shows that has no API yet. */
export type FollowUpOpportunityInfo = {
  customerName: string;
  customerPhone: string;
  stage: SalesOpStage;
  owner: ComboOption;
  ownerOptions: ComboOption[];
  proformas: FollowUpProforma[];
};

export type FollowUpSendProformaData = {
  proformaId: string;
  channel: ProformaSendChannel;
  phone: string;
};

/** Hooks for the final actions of each screen; the modal itself sends no request. */
export type FollowUpCallbacks = {
  onChangeOwner?: (owner: ComboOption) => void;
  onSaveConversation?: (text: string) => void;
  /** «فعلا منتفی شد» */
  onCancelOpportunity?: () => void;
  onSaveCustomResult?: (text: string) => void;
  /** «هنوز پاسخی دریافت نشد» */
  onReschedule?: (dueAt: string) => void;
  /** «منتظر پاسخ مشتری» */
  onAwaitCustomer?: (dueAt: string) => void;
  onSendProforma?: (data: FollowUpSendProformaData) => void;
  onChangePhone?: (phone: string) => void;
  onConvertToProject?: () => void;
  onCloseOpportunity?: (reason: string) => void;
};
