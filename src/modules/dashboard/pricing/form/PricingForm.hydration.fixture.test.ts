import { describe, expect, it } from "vitest";

import {
  getPricingHydrationIssues,
  getPricingOptionIssues,
  mapPricingInputToFormValues,
  type PricingSavedInput,
} from "./PricingForm.hydration";

import { buildPricingPayload } from "./Pricing.payload";

import type { PricingConfigData, PricingFormValues } from "./PricingForm.types";

import { materialCategoryRules } from "./modules/material/MaterialRules";

import { getMaterialDefaults } from "./modules/material/Material.defaults";

import { getEdgeDefaults } from "./modules/edge/Edge.default";

import { getPvcDefaults } from "./modules/pvc/Pvc.defaults";

import { getSmdDefaults } from "./modules/smd/Smd.defaults";

import { getCrystalDefaults } from "./modules/crystal/Crystal.defaults";

import { getPaintDefaults } from "./modules/paint/Paint.default";

import { getMetalBaseDefaults } from "./modules/metalBase/MetalBase.defaults";

import { getWoodDefaults } from "./modules/wood/Wood.defaults";

import { getPowerDefaults } from "./modules/power/Power.default";
// data.input نمونه واقعی پاسخ API (همان payload ارسالی POST)
const realInput: PricingSavedInput = {
  enableCutGlue: true,

  pvc: {
    khash: 0,

    enabled: true,

    nesting: { margin: 1.5 },

    material: { brandName: "A", materialName: "PVC", materialThickness: 10 },

    backlight: {
      enabled: true,

      material: { brandName: "B", materialName: "PVC", materialThickness: 4 },
    },
  },

  smd: {
    back: { color: null, brandName: "B", qualityName: "RGB" },

    front: { color: null, brandName: "A+", qualityName: "فول کالر" },

    enableBack: true,

    enableFront: true,
  },

  edge: {
    punchId: 7,

    property: {
      edgeSize: 1,

      brandName: "A",

      edgeColor2: null,

      edgeThickness: 1,
    },

    enablePunch: true,
  },

  paint: { color: "سفید" },

  doughy: {
    margin: 2,

    enabled: true,

    brandName: "A+",

    materialThickness: 8,
  },

  layer1: {
    khash: 0,

    punchId: 3,

    material: { brandName: "A+", materialName: "آهن", materialThickness: 1.5 },

    enablePunch: true,
  },

  layer2: {
    khash: 0,

    punchId: 1,

    material: { brandName: "B", materialName: "پلکسی" },

    enablePunch: true,
  },

  metals: { baseType: "مفتولی ساده", baseHeight: 1 },

  crystal: { color: "بی رنگ", position: "Internal" },

  category: "RingIron",

  layerMode: "Double",

  fileAddress:
    "https://storage.shidatis.ir/images/3161b6f8-aa45-49b5-ae9b-70fba3035c71-1405-08-17-15-45.svg",

  metalPlastic: { enabled: false, plasticEdgeSize: null },

  doubleEdgeRing: { enabled: true, edgeSize: 1 },
};

const categories = Object.keys(materialCategoryRules).map((value) => ({
  value,

  label: value,
}));

const freshDefaults = (): PricingFormValues => ({
  fileAddress: null,

  description: null,

  title: "",

  boardType: { id: "Chanelium", label: "Chanelium" },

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
});

const materialOptions = (overrides = {}) => ({
  materialNames: [],

  brandNames: [],

  materialColors: [],

  materialThicknesses: [],

  defaultMaterialName: null,

  punches: [],

  ...overrides,
});
// تنظیمات حداقلی برای سازنده payload؛ از روی input ساخته نشده است
const config: PricingConfigData = {
  smdAllowsFront: true,

  categories,

  selectedCategory: "RingIron",

  layerModes: [
    { value: "Single", label: "Single" },

    { value: "Double", label: "Double" },
  ],

  secondLayerStates: [],

  layer1: materialOptions(),

  layer2: materialOptions(),

  pvc: materialOptions(),

  edge: {
    brandNames: [],

    edgeColors: [],

    edgeColors2: [],

    edgeThicknesses: [],

    edgeSizes: [],

    implementationModels: [],
  },

  edgePunches: [],

  edgeRequiresSecondColor: false,
};

const map = (input: PricingSavedInput) =>
  mapPricingInputToFormValues(input, freshDefaults(), categories);

describe("PricingForm hydration — real API input", () => {
  it("maps every supplied field and keeps absent optional values empty", () => {
    const form = map(realInput);

    expect(form.enableCutGlue).toBe(true);

    expect(form.boardType).toEqual({ id: "RingIron", label: "RingIron" });

    expect(form.layerMode).toBe("Double");

    expect(form.fileAddress).toBe(realInput.fileAddress);

    expect(form.title).toBe("");

    expect(form.description).toBeNull();

    expect(form.modules.material.layer1).toEqual({
      material: {
        materialName: "آهن",

        brandName: "A+",

        materialColor: null,

        materialThickness: "1.5",
      },

      enablePunch: true,

      punchId: "3",

      khash: 0,
    });
    // ضخامت لایه دوم در input نیست: خالی، نه پیش‌فرض
    expect(form.modules.material.layer2).toEqual({
      material: {
        materialName: "پلکسی",

        brandName: "B",

        materialColor: null,

        materialThickness: null,
      },

      enablePunch: true,

      punchId: "1",

      khash: 0,
    });
    // edgeColor در input نیست و edgeColor2 برابر null است
    expect(form.modules.edge).toEqual({
      brandName: "A",

      edgeColor: null,

      secondEdgeColor: null,

      edgeThickness: "1",

      edgeSize: "1",

      implementationModel: null,

      enablePunch: true,

      punchId: "7",
    });

    expect(form.modules.pvc.needPVC).toBe(true);

    expect(form.modules.pvc.brandName).toBe("A");

    expect(form.modules.pvc.thickness).toBe("10");

    expect(form.modules.pvc.backlight).toMatchObject({
      enabled: true,

      brandName: "B",

      thickness: "4",

      margin: "1.5",
    });
    // فعال با رنگ null
    expect(form.modules.smd.front).toEqual({
      enabled: true,

      brandName: "A+",

      qualityName: "فول کالر",

      firstColor: null,

      secondColor: null,
    });

    expect(form.modules.smd.back).toEqual({
      enabled: true,

      brandName: "B",

      qualityName: "RGB",

      firstColor: null,

      secondColor: null,
    });

    expect(form.modules.crystal).toMatchObject({
      enabled: true,

      color: "بی رنگ",

      position: "Internal",
    });

    expect(form.modules.paint).toMatchObject({ enabled: true, color: "سفید" });

    expect(form.modules.metalBase).toMatchObject({
      enabled: true,

      baseType: "مفتولی ساده",

      baseHeight: "1",

      doughy: { enabled: true, brandName: "A+", thickness: "8", margin: "2" },

      doubleEdgeRing: { enabled: true, edgeSize: "1" },

      metalPlastic: {
        enabled: false,

        brandName: null,

        edgeColor: null,

        edgeSize: null,
      },
    });
    // RingIron دسته چوبی نیست
    expect(form.modules.wood.enabled).toBe(false);

    expect(form.modules.material.woodThickness).toBeNull();
  });

  it("restores enableCutGlue for true, false and legacy saved inputs", () => {
    expect(
      map({ category: "Cut", layerMode: "Single", enableCutGlue: true })
        .enableCutGlue,
    ).toBe(true);
    expect(
      map({ category: "Cut", layerMode: "Single", enableCutGlue: false })
        .enableCutGlue,
    ).toBe(false);
    expect(map({ category: "Cut", layerMode: "Single" }).enableCutGlue).toBe(
      false,
    );
    expect(
      map({ category: "SimpleIron", layerMode: "Single", enableCutGlue: true })
        .enableCutGlue,
    ).toBe(true);
  });

  it("includes enableCutGlue in the pricing payload", () => {
    const form = map({ ...realInput, enableCutGlue: true });
    const payload = buildPricingPayload(form, config, {});
    expect(payload.enableCutGlue).toBe(true);
  });

  it("round-trips input -> form -> buildPricingPayload", () => {
    const payload = buildPricingPayload(map(realInput), config, {});

    const { saveTarget, proformaId, salesOpportunityId, projectId, ...rest } =
      payload;

    expect({ saveTarget, proformaId, salesOpportunityId, projectId }).toEqual({
      saveTarget: "proforma",

      proformaId: null,

      salesOpportunityId: null,

      projectId: null,
    });

    expect(rest).toEqual(EXPECTED_ROUNDTRIP);
  });

  it("does not leak values from a previous calculation (fresh defaults each time)", () => {
    const first = map(realInput);

    first.modules.material.layer1.material.brandName = "EDITED";

    const second = map({ category: "Chanelium", layerMode: "Single" });

    expect(second.enableCutGlue).toBe(false);
    expect(second.modules.material.layer1.material.brandName).toBeNull();

    expect(second.modules.pvc.needPVC).toBe(false);

    expect(second.modules.smd.front.enabled).toBe(false);

    expect(second.modules.crystal.enabled).toBe(false);

    expect(second.modules.metalBase.enabled).toBe(false);

    expect(second.modules.edge.brandName).toBeNull();
  });

  it("preserves zero and false values", () => {
    const form = map({
      ...realInput,

      layer1: { ...realInput.layer1, khash: 0, enablePunch: false, punchId: 0 },

      metals: { baseType: "x", baseHeight: 0 },
    });

    expect(form.modules.material.layer1.khash).toBe(0);

    expect(form.modules.material.layer1.enablePunch).toBe(false);

    expect(form.modules.material.layer1.punchId).toBe("0");

    expect(form.modules.metalBase.baseHeight).toBe("0");
  });

  it.each(Object.keys(materialCategoryRules))(
    "maps category %s with its own fixed material names",

    (category) => {
      const form = map({ category, layerMode: "Double" });

      const rule = materialCategoryRules[category];

      expect(form.boardType?.id).toBe(category);

      expect(form.modules.material.layer1.material.materialName).toBe(
        rule.fixedMaterialNames.layer1 ?? null,
      );

      expect(form.modules.material.layer2.material.materialName).toBe(
        rule.fixedMaterialNames.layer2 ?? null,
      );
    },
  );
});

describe("PricingForm hydration — issues", () => {
  it("accepts the real input", () => {
    expect(getPricingHydrationIssues(realInput, categories)).toEqual([]);
  });

  it("flags an unknown category instead of substituting one", () => {
    const issues = getPricingHydrationIssues(
      { ...realInput, category: "Unknown" },

      categories,
    );

    expect(issues).toHaveLength(1);

    expect(map({ ...realInput, category: "Unknown" }).boardType).toBeNull();
  });

  it("flags missing input and missing category", () => {
    expect(getPricingHydrationIssues(null, categories)).toHaveLength(1);

    expect(
      getPricingHydrationIssues({ layerMode: "Double" }, categories),
    ).toHaveLength(1);
  });

  it("warns about saved options missing from current config without changing them", () => {
    const form = map(realInput);

    const issues = getPricingOptionIssues(form, {
      ...config,

      layer1: materialOptions({
        brandNames: [{ value: "Z", isDefault: true }],

        materialThicknesses: [{ value: 2, isDefault: true }],

        punches: [
          { id: 9, materialName: "آهن", punchModel: "x", isDefault: true },
        ],
      }),

      pvc: materialOptions({
        brandNames: [{ value: "A", isDefault: true }],
        materialThicknesses: [{ value: 10, isDefault: true }],
      }),
    });

    expect(issues).toHaveLength(3);

    expect(form.modules.material.layer1.material.brandName).toBe("A+");
  });

  it("warns about a saved edge brand missing from current options without replacing it", () => {
    const form = map({
      ...realInput,
      edge: {
        ...realInput.edge,
        property: {
          ...realInput.edge?.property,
          brandName: "B",
          edgeColor: "طلایی",
          edgeSize: 9,
        },
      },
    });

    const issues = getPricingOptionIssues(form, {
      ...config,
      edge: {
        ...config.edge,
        brandNames: [{ value: "آلووان", isDefault: true }],
        edgeColors: [
          { value: "طلایی", isDefault: false },
          { value: "نقره ای", isDefault: true },
        ],
        edgeSizes: [
          { value: 7, isDefault: true },
          { value: 9, isDefault: false },
        ],
      },
    });

    expect(issues).toContain("لبه: برند «B» در گزینه‌ها نیست.");
    expect(form.modules.edge.brandName).toBe("B");
    expect(form.modules.edge.edgeColor).toBe("طلایی");
    expect(form.modules.edge.edgeSize).toBe("9");
  });

  it("no warnings when options contain the saved values", () => {
    const form = map(realInput);

    expect(
      getPricingOptionIssues(form, {
        ...config,

        layer1: materialOptions({
          brandNames: [{ value: "A+", isDefault: true }],

          materialThicknesses: [{ value: 1.5, isDefault: true }],

          punches: [
            { id: 3, materialName: "آهن", punchModel: "x", isDefault: false },
          ],
        }),
      }),
    ).toEqual([]);
  });
});
// خروجی سازنده payload از فرم بارگذاری‌شده. تفاوت‌های عمدی/موجود با input:
// - فیلدهای غایب به null صریح تبدیل می‌شوند (materialColor، edgeColor،
//   layer2.materialThickness، color2، metalPlastic.brandName/edgeColor،
//   description) و title غایب به "" و wood غیرمرتبط به null.
// - doughy و doubleEdgeRing در سازنده فعلی رشته ارسال می‌شوند و کلید ضخامت
//   دوغی «thickness» است، در حالی که input ذخیره‌شده «materialThickness» عددی
//   دارد. این رفتار سازنده موجود است و در این مرحله تغییر نکرده است.
const EXPECTED_ROUNDTRIP = {
  enableCutGlue: true,

  fileAddress: realInput.fileAddress,

  title: "",

  description: null,

  category: "RingIron",

  layerMode: "Double",

  layer1: {
    material: {
      materialName: "آهن",

      brandName: "A+",

      materialColor: null,

      materialThickness: 1.5,
    },

    enablePunch: true,

    punchId: 3,

    khash: 0,
  },

  layer2: {
    material: {
      materialName: "پلکسی",

      brandName: "B",

      materialColor: null,

      materialThickness: null,
    },

    enablePunch: true,

    punchId: 1,

    khash: 0,
  },

  edge: {
    property: {
      brandName: "A",

      edgeColor: null,

      edgeColor2: null,

      edgeThickness: 1,

      edgeSize: 1,
    },

    enablePunch: true,

    punchId: 7,
  },

  pvc: {
    enabled: true,

    material: {
      materialName: "PVC",

      brandName: "A",

      materialColor: null,

      materialThickness: 10,
    },

    khash: 0,

    backlight: {
      enabled: true,

      material: {
        materialName: "PVC",

        brandName: "B",

        materialColor: null,

        materialThickness: 4,
      },
    },

    nesting: { margin: 1.5 },
  },

  smd: {
    enableFront: true,

    enableBack: true,

    front: {
      brandName: "A+",

      qualityName: "فول کالر",

      color: null,

      color2: null,
    },

    back: { brandName: "B", qualityName: "RGB", color: null, color2: null },
  },

  crystal: { color: "بی رنگ", position: "Internal" },

  paint: { color: "سفید" },

  metals: { baseType: "مفتولی ساده", baseHeight: 1 },

  doughy: { enabled: true, brandName: "A+", thickness: "8", margin: "2" },

  doubleEdgeRing: { enabled: true, edgeSize: "1" },

  wood: null,

  metalPlastic: {
    enabled: false,

    brandName: null,

    edgeColor: null,

    plasticEdgeSize: null,
  },
};
