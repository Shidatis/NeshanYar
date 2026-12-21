export type PricingSaveTarget =
  "proforma" | "sales_opportunity" | "project" | "calculate";

export type PricingSaveFields = {
  saveTarget: PricingSaveTarget;
  proformaId: string | null;
  salesOpportunityId: string | null;
  projectId: string | null;
};

export const buildPricingSaveFields = (
  source?: string | null,
  id?: string | null,
  salesOpportunityId?: string | null,
): PricingSaveFields => {
  const sourceId = id?.trim() || null;

  switch (source) {
    case "performa":
      return {
        saveTarget: "proforma",
        proformaId: sourceId,
        salesOpportunityId: salesOpportunityId?.trim() || null,
        projectId: null,
      };

    case "opportunity":
      return {
        saveTarget: "proforma",
        proformaId: null,
        salesOpportunityId: sourceId,
        projectId: null,
      };

    case "project":
      return {
        saveTarget: "project",
        proformaId: null,
        salesOpportunityId: null,
        projectId: sourceId,
      };

    case "calculate":
      return {
        saveTarget: "calculate",
        proformaId: null,
        salesOpportunityId: null,
        projectId: null,
      };

    default:
      return {
        saveTarget: "proforma",
        proformaId: null,
        salesOpportunityId: null,
        projectId: null,
      };
  }
};
