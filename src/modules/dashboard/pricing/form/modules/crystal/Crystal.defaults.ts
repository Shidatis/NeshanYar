
import type { CrystalFormValues } from "./Crystal.types";

export const getCrystalDefaults = (): CrystalFormValues => ({
  enabled: false,
  model: null,
  color: null,
});
