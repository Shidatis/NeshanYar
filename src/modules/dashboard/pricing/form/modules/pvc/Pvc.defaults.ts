
import type { PvcFormValues } from "./Pvc.types";

export const getPvcDefaults = (): PvcFormValues => ({
  needPVC: false,
  brandName: null,
  thickness: null,
  backLightMargin:{
    id: 1,
    label: "0",
  },
});
