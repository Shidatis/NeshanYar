import type {
  MaterialOptions,
  PricingConfigData,
  PricingFormValues,
} from "./PricingForm.types";
import { getMaterialDefaults } from "./modules/material/Material.defaults";
import { hasMaterialOption } from "./modules/material/materialOptionItems";
import { hasPricingOption } from "./pricingOptionItems";
import { getMaterialCategoryRule } from "./modules/material/MaterialRules";

type SavedNumber = string | number | null;

type SavedMaterial = {
  materialName?: string | null;
  brandName?: string | null;
  materialColor?: string | null;
  materialThickness?: SavedNumber;
};

type SavedLayer = {
  material?: SavedMaterial | null;
  enablePunch?: boolean;
  punchId?: SavedNumber;
  khash?: number | null;
};

type SavedSmdLight = {
  brandName?: string | null;
  brandName2?: string | null;
  qualityName?: string | null;
  color?: string | null;
  color2?: string | null;
};

type SavedPower = {
  enabled?: boolean;
  proportionalToSmd?: boolean;
  qualityFactor?: string | null;
};
export type PricingSavedInput = {
  category?: string | null;
  layerMode?: "Single" | "Double" | null;

  fileAddress?: string | null;
  title?: string | null;
  description?: string | null;
  enableCutGlue?: boolean | null;
  punchInsteadOfScrew?: boolean | null;
  layer1?: SavedLayer | null;
  layer2?: SavedLayer | null;

  edge?: {
    enablePunch?: boolean;
    punchId?: SavedNumber;
    property?: {
      brandName?: string | null;
      edgeColor?: string | null;
      edgeColor2?: string | null;
      edgeThickness?: SavedNumber;
      edgeSize?: SavedNumber;
      implementationModel?: string | null;
    } | null;
  } | null;

  pvc?: {
    enabled?: boolean;
    khash?: number | null;
    material?: SavedMaterial | null;
    nesting?: {
      margin?: SavedNumber;
    } | null;
    backlight?: {
      enabled?: boolean;
      material?: SavedMaterial | null;
    } | null;
  } | null;

  smd?: {
    enableFront?: boolean;
    enableBack?: boolean;
    front?: SavedSmdLight | null;
    back?: SavedSmdLight | null;
  } | null;

  crystal?: {
    color?: string | null;
    position?: "Internal" | "External" | null;
  } | null;

  paint?: {
    color?: string | null;
  } | null;

  metals?: {
    baseType?: string | null;
    baseHeight?: SavedNumber;
  } | null;

  doughy?: {
    enabled?: boolean;
    brandName?: string | null;
    materialThickness?: SavedNumber;
    margin?: SavedNumber;
  } | null;

  doubleEdgeRing?: {
    enabled?: boolean;
    edgeSize?: SavedNumber;
  } | null;

  metalPlastic?: {
    enabled?: boolean;
    brandName?: string | null;
    edgeColor?: string | null;
    plasticEdgeSize?: SavedNumber;
  } | null;

  wood?: {
    brandName?: string | null;
    materialThickness?: SavedNumber;
  } | null;

  // فقط در دسته‌هایی که showWoodThickness دارند در payload ارسال می‌شود.
  woodThickness?: SavedNumber;
  power?: SavedPower;
};

export const readPricingSavedInput = (
  value: unknown,
): PricingSavedInput | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as PricingSavedInput;
};

type MaterialFormLayer = PricingFormValues["modules"]["material"]["layer1"];

type SmdFormLight = PricingFormValues["modules"]["smd"]["front"];

const WOOD_CATEGORIES = ["VacuumIronRing", "VacuumSteelRing"];

const asString = (value: SavedNumber | undefined): string | null => {
  if (value === null || value === undefined) {
    return null;
  }

  return String(value);
};

const mapLayer = (
  saved: SavedLayer | null | undefined,
  defaults: MaterialFormLayer,
): MaterialFormLayer => ({
  ...defaults,

  material: {
    ...defaults.material,

    materialName:
      saved?.material?.materialName ?? defaults.material.materialName,

    brandName: saved?.material?.brandName ?? null,

    materialColor: saved?.material?.materialColor ?? null,

    materialThickness: asString(saved?.material?.materialThickness),
  },

  enablePunch: saved?.enablePunch ?? false,
  punchId: asString(saved?.punchId),
  khash: saved?.khash ?? defaults.khash,
});

const mapSmdLight = (
  saved: SavedSmdLight | null | undefined,
  enabled: boolean,
  defaults: SmdFormLight,
): SmdFormLight => ({
  ...defaults,

  enabled,
  brandName: saved?.brandName ?? null,
  brandName2: saved?.brandName2 ?? null,
  qualityName: saved?.qualityName ?? null,
  firstColor: saved?.color ?? null,
  secondColor: saved?.color2 ?? null,
});

export const mapPricingInputToFormValues = (
  input: PricingSavedInput,
  defaults: PricingFormValues,
  categories: {
    value: string;
    label: string;
  }[],
): PricingFormValues => {
  const category = input.category ?? null;

  const categoryOption = categories.find((item) => item.value === category);

  const canUseWood = category != null && WOOD_CATEGORIES.includes(category);

  const woodEnabled = canUseWood && input.wood != null;

  // پیش‌فرض متریال بر اساس دسته ذخیره‌شده، نه دسته پیش‌فرض فرم
  const materialDefaults = category
    ? getMaterialDefaults(category)
    : defaults.modules.material;

  return {
    ...defaults,

    fileAddress: input.fileAddress ?? defaults.fileAddress,

    title: input.title ?? defaults.title,

    description: input.description ?? defaults.description,
    enableCutGlue: input.enableCutGlue ?? defaults.enableCutGlue,
    punchInsteadOfScrew:
      input.punchInsteadOfScrew ?? defaults.punchInsteadOfScrew,
    boardType: categoryOption
      ? {
          id: categoryOption.value,
          label: categoryOption.label,
        }
      : null,

    layerMode: input.layerMode ?? defaults.layerMode,

    modules: {
      ...defaults.modules,

      // -------------------------
      // Material
      // -------------------------
      material: {
        ...materialDefaults,

        layer1: mapLayer(input.layer1, materialDefaults.layer1),

        layer2: mapLayer(input.layer2, materialDefaults.layer2),

        woodThickness: asString(input.woodThickness),
      },

      // -------------------------
      // Edge
      // -------------------------
      edge: {
        ...defaults.modules.edge,

        brandName: input.edge?.property?.brandName ?? null,

        edgeColor: input.edge?.property?.edgeColor ?? null,

        secondEdgeColor: input.edge?.property?.edgeColor2 ?? null,

        edgeThickness: asString(input.edge?.property?.edgeThickness),

        edgeSize: asString(input.edge?.property?.edgeSize),

        implementationModel:
          input.edge?.property?.implementationModel ?? null,

        enablePunch: input.edge?.enablePunch ?? false,

        punchId: asString(input.edge?.punchId),
      },

      // -------------------------
      // PVC + Backlight
      // -------------------------
      pvc: {
        ...defaults.modules.pvc,

        needPVC: input.pvc?.enabled ?? false,

        brandName: input.pvc?.material?.brandName ?? null,

        thickness: asString(input.pvc?.material?.materialThickness),

        backlight: {
          ...defaults.modules.pvc.backlight!,

          enabled: input.pvc?.backlight?.enabled ?? false,

          brandName: input.pvc?.backlight?.material?.brandName ?? null,

          thickness: asString(
            input.pvc?.backlight?.material?.materialThickness,
          ),

          margin: asString(input.pvc?.nesting?.margin),
        },
      },

      // -------------------------
      // SMD
      // -------------------------
      smd: {
        front: mapSmdLight(
          input.smd?.front,
          input.smd?.enableFront ?? false,
          defaults.modules.smd.front,
        ),

        back: mapSmdLight(
          input.smd?.back,
          input.smd?.enableBack ?? false,
          defaults.modules.smd.back,
        ),
      },

      // -------------------------
      // Crystal
      // -------------------------
      crystal: {
        ...defaults.modules.crystal,

        enabled: input.crystal != null,

        color: input.crystal?.color ?? null,

        position: input.crystal?.position ?? defaults.modules.crystal.position,
      },

      // -------------------------
      // Paint
      // -------------------------
      paint: {
        ...defaults.modules.paint,

        enabled: input.paint != null,

        color: input.paint?.color ?? null,
      },

      // -------------------------
      // MetalBase
      // -------------------------
      metalBase: {
        ...defaults.modules.metalBase,

        enabled: input.metals != null,

        baseType: input.metals?.baseType ?? null,

        baseHeight: asString(input.metals?.baseHeight),

        doughy: {
          ...defaults.modules.metalBase.doughy,

          enabled: input.doughy?.enabled ?? false,

          brandName: input.doughy?.brandName ?? null,

          thickness: asString(input.doughy?.materialThickness),

          margin: asString(input.doughy?.margin),
        },

        doubleEdgeRing: {
          ...defaults.modules.metalBase.doubleEdgeRing,

          enabled: input.doubleEdgeRing?.enabled ?? false,

          edgeSize: asString(input.doubleEdgeRing?.edgeSize),
        },

        metalPlastic: {
          ...defaults.modules.metalBase.metalPlastic,

          enabled: input.metalPlastic?.enabled ?? false,

          brandName: input.metalPlastic?.brandName ?? null,

          edgeColor: input.metalPlastic?.edgeColor ?? null,

          edgeSize: asString(input.metalPlastic?.plasticEdgeSize),
        },
      },

      // -------------------------
      // Wood
      // -------------------------
      wood: {
        ...defaults.modules.wood,

        enabled: woodEnabled,

        brandName: woodEnabled ? (input.wood?.brandName ?? null) : null,

        thickness: woodEnabled ? asString(input.wood?.materialThickness) : null,
      },
      // -------------------------
      // Power
      // -------------------------
      power: {
        ...defaults.modules.power,

        enabled:
          input.power != null &&
          input.power.enabled !== false &&
          input.power.proportionalToSmd !== false,
        qualityFactor: input.power?.qualityFactor ?? null,
      },
    },
  };
};

// -----------------------------------------
// بررسی سازگاری ورودی ذخیره‌شده با گزینه‌های فعلی
// -----------------------------------------

const LAYER_MODES = ["Single", "Double"];

/**
 * خطاهای مسدودکننده: بدون رفع آن‌ها فرم قابل بارگذاری نیست.
 */
export const getPricingHydrationIssues = (
  input: PricingSavedInput | null | undefined,
  categories: { value: string; label: string }[],
): string[] => {
  if (!input) {
    return ["ورودی محاسبه قبلی خالی است."];
  }

  const issues: string[] = [];

  if (!input.category) {
    issues.push("نوع تابلو در محاسبه قبلی ثبت نشده است.");
  } else if (!categories.some((item) => item.value === input.category)) {
    issues.push(
      `نوع تابلو «${input.category}» در فهرست فعلی نوع تابلوها وجود ندارد.`,
    );
  }

  if (input.layerMode != null && !LAYER_MODES.includes(input.layerMode)) {
    issues.push(`مدل اجرای لایه «${input.layerMode}» نامعتبر است.`);
  }

  return issues;
};

const checkMaterialLayer = (
  label: string,
  layer: PricingFormValues["modules"]["material"]["layer1"],
  options: MaterialOptions | null,
  fixedMaterialName: string | null | undefined,
  issues: string[],
) => {
  if (!options) return;

  const material = layer.material;

  if (
    !fixedMaterialName &&
    material.materialName != null &&
    !hasMaterialOption(options.materialNames, material.materialName)
  ) {
    issues.push(`${label}: جنس «${material.materialName}» در گزینه‌ها نیست.`);
  }

  if (
    material.brandName != null &&
    !hasMaterialOption(options.brandNames, material.brandName)
  ) {
    issues.push(`${label}: برند «${material.brandName}» در گزینه‌ها نیست.`);
  }

  if (
    material.materialColor != null &&
    !hasMaterialOption(options.materialColors, material.materialColor)
  ) {
    issues.push(`${label}: رنگ «${material.materialColor}» در گزینه‌ها نیست.`);
  }

  if (
    material.materialThickness != null &&
    !hasMaterialOption(
      options.materialThicknesses,
      Number(material.materialThickness),
    )
  ) {
    issues.push(
      `${label}: ضخامت «${material.materialThickness}» در گزینه‌ها نیست.`,
    );
  }

  if (
    layer.enablePunch &&
    layer.punchId != null &&
    options.punches.length > 0 &&
    !options.punches.some((punch) => String(punch.id) === layer.punchId)
  ) {
    issues.push(`${label}: پانچ با شناسه ${layer.punchId} در گزینه‌ها نیست.`);
  }
};

/**
 * هشدارهای غیرمسدودکننده: مقدار ذخیره‌شده حفظ می‌شود اما در گزینه‌های
 * فعلی API پیدا نشد. هیچ مقدار جایگزینی انتخاب نمی‌شود.
 * متریال لایه‌ها، PVC و لبه از تنظیمات قیمت‌گذاری بررسی می‌شوند.
 * مقدار ذخیره‌شده حفظ می‌شود و با پیش‌فرض جایگزین نمی‌شود.
 */
export const getPricingOptionIssues = (
  values: PricingFormValues,
  config: PricingConfigData,
): string[] => {
  const issues: string[] = [];
  const category = values.boardType?.id ?? null;
  const rule = getMaterialCategoryRule(category);
  const material = values.modules.material;

  if (
    values.layerMode != null &&
    config.layerModes.length > 0 &&
    !config.layerModes.some((mode) => mode.value === values.layerMode)
  ) {
    issues.push(`مدل اجرای لایه «${values.layerMode}» در گزینه‌ها نیست.`);
  }

  checkMaterialLayer(
    "لایه اول",
    material.layer1,
    config.layer1,
    rule?.fixedMaterialNames.layer1,
    issues,
  );

  if ((rule?.fixedLayerMode ?? values.layerMode) === "Double") {
    checkMaterialLayer(
      "لایه دوم",
      material.layer2,
      config.layer2,
      rule?.fixedMaterialNames.layer2,
      issues,
    );
  }

  const edge = values.modules.edge;

  if (config.edge) {
    if (
      edge.brandName != null &&
      !hasPricingOption(config.edge.brandNames, edge.brandName)
    ) {
      issues.push(`لبه: برند «${edge.brandName}» در گزینه‌ها نیست.`);
    }

    if (
      edge.edgeColor != null &&
      !hasPricingOption(config.edge.edgeColors, edge.edgeColor)
    ) {
      issues.push(`لبه: رنگ «${edge.edgeColor}» در گزینه‌ها نیست.`);
    }

    if (
      edge.secondEdgeColor != null &&
      config.edgeRequiresSecondColor &&
      !hasPricingOption(config.edge.edgeColors2, edge.secondEdgeColor)
    ) {
      issues.push(`لبه: رنگ دوم «${edge.secondEdgeColor}» در گزینه‌ها نیست.`);
    }

    if (
      edge.edgeThickness != null &&
      config.edge.edgeThicknesses.length > 0 &&
      !hasPricingOption(config.edge.edgeThicknesses, Number(edge.edgeThickness))
    ) {
      issues.push(`لبه: ضخامت «${edge.edgeThickness}» در گزینه‌ها نیست.`);
    }

    if (
      edge.edgeSize != null &&
      !hasPricingOption(config.edge.edgeSizes, Number(edge.edgeSize))
    ) {
      issues.push(`لبه: سایز «${edge.edgeSize}» در گزینه‌ها نیست.`);
    }

    if (
      edge.implementationModel != null &&
      config.edge.implementationModels.length > 0 &&
      !hasPricingOption(
        config.edge.implementationModels,
        edge.implementationModel,
      )
    ) {
      issues.push(
        `لبه: مدل اجرا «${edge.implementationModel}» در گزینه‌ها نیست.`,
      );
    }

    if (
      edge.enablePunch &&
      edge.punchId != null &&
      config.edgePunches.length > 0 &&
      !config.edgePunches.some((punch) => String(punch.id) === edge.punchId)
    ) {
      issues.push(`لبه: پانچ با شناسه ${edge.punchId} در گزینه‌ها نیست.`);
    }
  }

  const pvc = values.modules.pvc;

  if (pvc.needPVC && config.pvc) {
    if (
      pvc.brandName != null &&
      !hasMaterialOption(config.pvc.brandNames, pvc.brandName)
    ) {
      issues.push(`PVC: برند «${pvc.brandName}» در گزینه‌ها نیست.`);
    }

    if (
      pvc.thickness != null &&
      !hasMaterialOption(
        config.pvc.materialThicknesses,
        Number(pvc.thickness),
      )
    ) {
      issues.push(`PVC: ضخامت «${pvc.thickness}» در گزینه‌ها نیست.`);
    }
  }

  return issues;
};
