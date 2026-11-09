import type { CrystalFormValues } from "./Crystal.types";

export const getCrystalDefaults = (): CrystalFormValues => ({
  enabled: false,
  color: null,
  position: "External",
});
