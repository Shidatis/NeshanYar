export type CatalogKind = "supplies" | "services";

/** Row of `/supplies` or `/services`. Price is the catalog fee already read by proforma items. */
export type CatalogProduct = {
  id: string;
  name: string;
  feeToman?: number;
};
