import { describe, expect, it } from "vitest";

import {
  mapPricingInputToFormValues,
  readPricingSavedInput,
} from "./PricingForm.hydration";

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

const categories = [
  { value: "Chanelium", label: "چنلیوم" },
  { value: "RingIron", label: "آهن رینگی" },
  { value: "SimpleSteel", label: "استیل ساده" },
];

const defaults: PricingFormValues = {
  fileAddress: null,
  description: null,
  title: "",
  boardType: null,
  layerMode: null,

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
};

describe("PricingForm hydration", () => {
  it("restores Chanelium Double", () => {
    const result = mapPricingInputToFormValues(
      {
        category: "Chanelium",
        layerMode: "Double",
        enableCutGlue: true,
        layer1: {
          material: {
            materialName: "پلکسی",
            brandName: "A+",
          },
        },

        layer2: {
          material: {
            materialName: "مولتی استایل",
            brandName: "A+",
            materialColor: "طلایی آینه",
          },
          enablePunch: true,
          punchId: 6,
          khash: 0,
        },

        edge: {
          enablePunch: true,
          punchId: 1,
          property: {
            brandName: "B",
            edgeColor: "طلایی",
            edgeSize: 9,
          },
        },

        pvc: {
          enabled: true,
          material: {
            brandName: "A",
            materialThickness: 10,
          },
          nesting: {
            margin: 2,
          },
          backlight: {
            enabled: true,
            material: {
              brandName: "A+",
              materialThickness: 10,
            },
          },
        },

        smd: {
          enableFront: true,
          enableBack: true,
          front: {
            brandName: "B",
            qualityName: "تکرنگ",
            color: "آبی",
          },
          back: {
            brandName: "A+",
            qualityName: "فول کالر",
            color: null,
          },
        },

        crystal: {
          color: "بی رنگ",
          position: "Internal",
        },
      },
      defaults,
      categories,
    );

    expect(result.boardType?.id).toBe("Chanelium");
    expect(result.layerMode).toBe("Double");

    expect(result.modules.material.layer2.punchId).toBe("6");

    expect(result.modules.material.layer2.khash).toBe(0);

    expect(result.modules.edge.punchId).toBe("1");
    expect(result.modules.edge.edgeSize).toBe("9");

    expect(result.modules.pvc.needPVC).toBe(true);

    expect(result.modules.pvc.backlight?.margin).toBe("2");

    expect(result.modules.smd.front.enabled).toBe(true);
    expect(result.modules.smd.front.firstColor).toBe("آبی");

    expect(result.modules.smd.back.enabled).toBe(true);
    expect(result.modules.smd.back.firstColor).toBeNull();

    expect(result.modules.crystal.enabled).toBe(true);
    expect(result.modules.crystal.position).toBe("Internal");
  });

  it("restores RingIron with PVC and doughy enabled", () => {
    const result = mapPricingInputToFormValues(
      {
        category: "RingIron",
        layerMode: "Double",
        enableCutGlue: false,
        punchInsteadOfScrew: false,
        layer1: {
          material: {
            materialName: "آهن",
            brandName: "A+",
            materialThickness: 1.5,
          },
          enablePunch: true,
          punchId: 3,
        },

        metals: {
          baseType: "مفتولی ساده",
          baseHeight: 1,
        },

        doughy: {
          enabled: true,
          brandName: "A+",
          materialThickness: 8,
          margin: 2,
        },

        doubleEdgeRing: {
          enabled: true,
          edgeSize: 1,
        },

        pvc: {
          enabled: true,
          nesting: {
            margin: 1.5,
          },
        },

        paint: {
          color: "سفید",
        },
      },
      defaults,
      categories,
    );

    expect(result.boardType?.id).toBe("RingIron");

    expect(result.modules.material.layer1.material.materialThickness).toBe(
      "1.5",
    );

    expect(result.modules.metalBase.baseHeight).toBe("1");

    expect(result.modules.metalBase.doughy.thickness).toBe("8");

    expect(result.modules.metalBase.doughy.margin).toBe("2");

    expect(result.modules.metalBase.doubleEdgeRing.edgeSize).toBe("1");

    expect(result.modules.pvc.needPVC).toBe(true);

    expect(result.modules.metalBase.doughy.enabled).toBe(true);

    expect(result.modules.paint.color).toBe("سفید");
  });

  it("restores power from the saved proportionalToSmd payload", () => {
    const result = mapPricingInputToFormValues(
      {
        category: "SimpleSteel",
        layerMode: "Single",
        power: {
          proportionalToSmd: true,
          qualityFactor: "+A",
        },
      },
      defaults,
      categories,
    );

    expect(result.modules.power).toEqual({
      enabled: true,
      qualityFactor: "+A",
    });
  });

  it("reads the saved proforma item input", () => {
    expect(readPricingSavedInput({ category: "Chanelium", pvc: { enabled: true } })).toEqual({
      category: "Chanelium",
      pvc: { enabled: true },
    });
    expect(readPricingSavedInput(null)).toBeNull();
    expect(readPricingSavedInput([])).toBeNull();
  });
});
