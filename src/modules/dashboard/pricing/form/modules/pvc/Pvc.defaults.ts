
import type { PvcFormValues } from "./Pvc.types";

export const getPvcDefaults = (): PvcFormValues => ({
  needPVC: false,
  brandName: null,
  thickness: null,
  backlight: {
    enabled: false,
    brandName: null,
    thickness: null,
    margin: null,
  },
});
