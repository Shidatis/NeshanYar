import type { PricingFormValues } from "./PricingForm.types";
import { getMaterialDefaults } from "./modules/material/Material.defaults";
import { getEdgeDefaults } from "./modules/edge/Edge.default";
import { getPvcDefaults } from "./modules/pvc/Pvc.defaults";
import { getSmdDefaults } from "./modules/smd/Smd.defaults";
import { getCrystalDefaults } from "./modules/crystal/Crystal.defaults";
import { getPaintDefaults } from "./modules/paint/Paint.default";
import { getMetalBaseDefaults } from "./modules/metalBase/MetalBase.defaults";
import { getWoodDefaults } from "./modules/wood/Wood.defaults";
import { getPowerDefaults } from "./modules/power/Power.default";

// مقادیر اولیه فرم جدید؛ هر بار یک شیء تازه (برای فرم جدید و پاک کردن اطلاعات)
export const getPricingInitialValues = (): PricingFormValues => ({
  fileAddress: null,
  description: null,
  title: "",

  boardType: {
    id: "Chanelium",
    label: "چنلیوم",
  },

  layerMode: "Double",

  modules: {
    material: getMaterialDefaults("Chanelium"),
    edge: getEdgeDefaults(),
    pvc: getPvcDefaults(),
    smd: getSmdDefaults(),
    crystal: getCrystalDefaults(),
    paint: getPaintDefaults(),
    metalBase: getMetalBaseDefaults(),
    wood: getWoodDefaults(),
    power: getPowerDefaults(),
  },
  enableCutGlue: false,
  punchInsteadOfScrew: false,
});
