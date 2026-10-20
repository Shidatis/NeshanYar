import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { ProformaStatus } from "@/modules/dashboard/performaInvoices/proforma.types";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

/** Payload of `ref.current.open()`. */
export type FollowUpPayload = {
  actionTitle: string;
  actionId: string;
  opportunityId: string;
  opportunityTitle: string;
  /** ISO datetime */
  dueAt: string;
  /** Only openers that have the opportunity pass these (ActionDetail); dependent rows hide otherwise. */
  customerName?: string;
  customerPhone?: string;
  stage?: SalesOpStage;
  owner?: ComboOption;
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

export type ProformaSendChannel = "social" | "sms";

export type FollowUpProforma = {
  id: string;
  code: string;
  codeLabel: string;
  title: string;
  customerName: string;
  customerPhone: string;
  amountToman: number;
  status: ProformaStatus;
  statusLabel: string;
  isFinal: boolean;
  createdAt: string;
  validUntil: string;
  shareUrl: string;
};

/** Hooks for the changes that have no API yet; results are posted by the modal itself. */
export type FollowUpCallbacks = {
  onChangeOwner?: (owner: ComboOption) => void;
  onChangePhone?: (phone: string) => void;
};
