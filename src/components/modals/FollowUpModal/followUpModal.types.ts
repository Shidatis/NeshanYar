import type { SalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import type { ProformaStatus } from "@/modules/dashboard/performaInvoices/proforma.types";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

export type FollowUpPayload = {
  actionTitle: string;
  actionId: string;
  opportunityId: string;
  opportunityTitle: string;
  dueAt: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  stage?: SalesOpStage;
  owner?: ComboOption;
  /** Restores the modal after leaving for the proforma form. */
  resumeHistory?: FollowUpScreen[];
  resumeProformaId?: string;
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
  onChangePhone?: (phone: string) => void;
};
