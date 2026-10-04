export type OpportunityStageId =
  | "awareness"
  | "evaluation"
  | "decision"
  | "bonding"
  | "feedback"
  | "advocacy";

export type OpportunityDetailData = {
  id: string;
  title: string;
  customer: string;
  customerType: string;
  phone: string;
  registeredAt: string;
  projectValue: number;
  accountManager: string;
  lastInteraction: string;
  description: string;
  stageId: OpportunityStageId;
};
