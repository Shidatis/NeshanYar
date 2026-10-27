
import type { WoodFormValues } from "./Wood.types";

export const getWoodDefaults = (): WoodFormValues => ({
  enabled: false,
  brandName: null,
  thickness: null,
});
