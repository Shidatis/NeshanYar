import { describe, expect, it } from "vitest";
import { createFormControl } from "react-hook-form";

import { getPricingInitialValues } from "./PricingForm.defaults";
import { mapPricingInputToFormValues } from "./PricingForm.hydration";
import type { PricingFormValues } from "./PricingForm.types";

// فقط منطق reset در store فرم بدون DOM؛ دکمه و remount در مرورگر تأیید نشده‌اند
const saved = mapPricingInputToFormValues(
  {
    category: "RingIron",
    layerMode: "Double",
    title: "saved",
    fileAddress: "https://h.test/a.svg",
    layer1: { material: { brandName: "A+", materialName: "آهن" } },
    pvc: { enabled: true, material: { brandName: "A" } },
  },
  getPricingInitialValues(),
  [{ value: "RingIron", label: "RingIron" }],
);

const hydratedControl = () => {
  const { control } = createFormControl<PricingFormValues>({
    defaultValues: getPricingInitialValues(),
  });
  // همان کاری که PricingForm هنگام بارگذاری محاسبه قبلی انجام می‌دهد
  control._reset(saved);
  return control;
};

describe("pricing clear form", () => {
  it("root cause: reset() without values returns to the hydrated values", () => {
    const control = hydratedControl();
    control._reset();
    expect(control._getWatch("fileAddress")).toBe("https://h.test/a.svg");
    expect(control._getWatch("boardType")).toEqual({
      id: "RingIron",
      label: "RingIron",
    });
  });

  it("clear resets to the blank initial form, not the saved calculation", () => {
    const control = hydratedControl();
    control._reset(getPricingInitialValues());

    expect(control._getWatch()).toEqual(getPricingInitialValues());
    expect(control._getWatch("fileAddress")).toBeNull();
    expect(control._getWatch("title")).toBe("");
    expect(control._getWatch("modules.pvc.needPVC")).toBe(false);

    // پس از پاک کردن، reset() بعدی هم به حالت خالی برمی‌گردد نه مقادیر ذخیره‌شده
    control._reset();
    expect(control._getWatch("fileAddress")).toBeNull();
  });

  it("initial values are a fresh object each call", () => {
    const a = getPricingInitialValues();
    const b = getPricingInitialValues();
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
    expect(a.modules.material).not.toBe(b.modules.material);
  });
});