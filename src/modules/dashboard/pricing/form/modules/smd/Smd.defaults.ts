import type {
    SmdFormValues,
    SmdLightValues,
  } from "./Smd.types";
  
  export const getSmdLightDefaults = (): SmdLightValues => ({
    enabled: false,
    brandName: null,
    qualityName: null,
    firstColor: null,
    secondColor: null,
  });
  
  export const getSmdDefaults = (): SmdFormValues => ({
    front: getSmdLightDefaults(),
    back: getSmdLightDefaults(),
  });