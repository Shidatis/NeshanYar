
import type { PricingFormValues } from "../../PricingForm.types";

type PvcMaterialPayload = {
  materialName: string | null;
  brandName: string | null;
  materialColor: string | null;
  materialThickness: number | null;
};

export type PvcPayload = {
  enabled: boolean;
  material: PvcMaterialPayload;
  khash: number;
  backlight: {
    enabled: boolean;
    material: PvcMaterialPayload;
  };
  nesting: {
    margin: number | null;
  };
};

const toNumber = (
  value: string | null
): number | null => {
  if (value == null || value.trim() === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const buildMaterial = (
  brandName: string | null,
  thickness: string | null,
  enabled: boolean
): PvcMaterialPayload => {
  return {
    materialName: "PVC",
    brandName: enabled ? brandName : null,
    materialColor: null,
    materialThickness: enabled
      ? toNumber(thickness)
      : null,
    
  };
};

export const buildPvcPayload = (
  values: PricingFormValues
): PvcPayload => {
  const pvc = values.modules.pvc;
  const hasCategory = !!values.boardType?.id;

  // PVC اصلی
  const enabled =
    hasCategory && pvc.needPVC === true;

  // بک‌لایت PVC مستقل از PVC اصلی و نورهای SMD
  const backlight = pvc.backlight;
  const backlightEnabled =
    hasCategory && backlight?.enabled === true;

  return {
    enabled,

    material: buildMaterial(
      pvc.brandName,
      pvc.thickness,
      enabled
    ),

    khash: 0,

    backlight: {
      enabled: backlightEnabled,
      material: buildMaterial(
        backlight?.brandName ?? null,
        backlight?.thickness ?? null,
        backlightEnabled
      ),
    },
    nesting:{margin: pvc.backlight?.margin ? Number(pvc.backlight.margin) : null,}
  };
};
