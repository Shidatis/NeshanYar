import type {
  SalesOpActionType,
  SalesOpStage,
} from "@/modules/dashboard/opportunity/opportunity.types";
import type { ProformaStatus } from "@/modules/dashboard/performaInvoices/proforma.types";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";

export type FollowUpPayload = {
  actionTitle: string;
  actionId: string;
  opportunityId: string;
  opportunityTitle: string;
  dueAt: string;
  /** نوع اقدام برای شاخه‌بندی فلو پیگیری */
  actionType?: SalesOpActionType;
  /** e.g. «طراحی‌ها» — used in the result-step header subtitle */
  actionTypeLabel?: string;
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
  | "designFollowUp"
  | "designCustom"
  | "outcomeApproved"
  | "conversationForm"
  | "negotiationDisagree"
  | "proformaList"
  | "proformaDetail"
  | "sendProforma"
  | "changePhone"
  | "sendSuccess"
  | "convert"
  | "congrats"
  | "closeOpportunity";

/** اقدام بعدی مشترک فلو طراحی / پیش‌فاکتور / وام / مذاکره */
export type RelatedOutcomeNextAction =
  | "design_approved"
  | "design_revision_requested"
  | "design_rejected"
  | "proforma_approved"
  | "proforma_terms_change_requested"
  | "proforma_rejected"
  | "loan_documents_received"
  | "loan_awaiting_documents"
  | "negotiation_agreed"
  | "negotiation_renegotiate"
  | "negotiation_new_proposal"
  | "negotiation_disagreed"
  | "wait_for_customer"
  | "custom"
  | "close_opportunity";

/** دلایل عدم توافق با مشتری */
export type NegotiationDisagreeReason =
  | "price"
  | "payment_terms"
  | "design_specs"
  | "delivery_time"
  | "other_supplier"
  | "other";

/** @deprecated استفاده از RelatedOutcomeNextAction */
export type DesignNextAction = RelatedOutcomeNextAction;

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
