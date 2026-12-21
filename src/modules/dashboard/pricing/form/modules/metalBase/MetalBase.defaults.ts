
import type { MetalBaseFormValues } from "./MetalBase.types";

export const getMetalBaseDefaults = (): MetalBaseFormValues => ({
  enabled: false,
  baseType: null,
  baseHeight: null,

  doughy: {
    enabled: false,
    brandName: null,
    thickness: null,
    margin: null,
  },
  doubleEdgeRing: {
    enabled: false,
    edgeSize: null,
  },
  
  metalPlastic: {
    enabled: false,
    brandName: null,
    edgeColor: null,
    edgeSize: null,
  },

});
