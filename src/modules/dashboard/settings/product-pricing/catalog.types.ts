export type CatalogKind = "supplies" | "services" | "categories";

/** Row of `/supplies` or `/services`. Price is the catalog fee already read by proforma items. */
export type CatalogProduct = {
  id: string;
  name: string;
  minimumQuantity?: number;
  feeToman?: number;
  status?: string;
};

/** Row of `/settings/category-prices`. */
export type CategoryInterest = {
  category: string;
  percentAdjustment?: number;
  includeWage: boolean;
  changed: boolean;
};
