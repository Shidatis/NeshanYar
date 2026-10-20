
import type {
    PricingFormValues,
    PricingConfigData,
  } from "../../PricingForm.types";
  
  import type { SmdLightValues } from "./Smd.types";
  
  export type SmdLightPayload = {
    brandName: string | null;
    qualityName: string | null;
    color: string | null;
    color2: string | null;
  };
  
  export type SmdPayload = {
    enableFront: boolean;
    enableBack: boolean;
    front: SmdLightPayload;
    back: SmdLightPayload;
  };
  
  const buildLightPayload = (
    light: SmdLightValues,
    enabled: boolean
  ): SmdLightPayload => {
    if (!enabled) {
      return {
        brandName: null,
        qualityName: null,
        color: null,
        color2: null,
      };
    }

    return {
      brandName: light.brandName,
      qualityName: light.qualityName,
      color:
        light.qualityName === "تکرنگ" || light.qualityName === "ترکیبی"
          ? light.firstColor
          : null,
      color2:
        light.qualityName === "ترکیبی"
          ? light.secondColor
          : null,
    };
  };
  
  export const buildSmdPayload = (
    values: PricingFormValues,
    config: PricingConfigData | null
  ): SmdPayload => {
    const smd = values.modules.smd;
  
    const pvcEnabled = values.modules.pvc.needPVC === true;
  
    const enableFront =
      pvcEnabled &&
      config?.smdAllowsFront === true &&
      smd.front.enabled === true;
  
    const enableBack =
      pvcEnabled &&
      smd.back.enabled === true;
  
    return {
      enableFront,
      enableBack,
      front: buildLightPayload(smd.front, enableFront),
      back: buildLightPayload(smd.back, enableBack),
    };
  };
  