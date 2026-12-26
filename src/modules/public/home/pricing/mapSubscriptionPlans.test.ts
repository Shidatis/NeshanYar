import { describe, expect, it } from "vitest";
import { mapPurchasablePlans } from "./mapSubscriptionPlans";
import { getPlanPeriodPricing } from "./plans";
import type { SubscriptionPlanItem } from "./subscriptionPlans.types";

const item = (
  overrides: Partial<SubscriptionPlanItem> & Pick<SubscriptionPlanItem, "code">,
): SubscriptionPlanItem => ({
  title: overrides.code,
  rank: 1,
  priceToman: 1_000,
  entitlements: {},
  purchasable: true,
  ...overrides,
});

describe("mapPurchasablePlans", () => {
  it("hides non-purchasable plans and keeps API title and price", () => {
    const plans = mapPurchasablePlans([
      item({
        code: "free",
        title: "رایگان",
        rank: 0,
        priceToman: 0,
        purchasable: false,
      }),
      item({
        code: "basic",
        title: "عادی",
        rank: 1,
        priceToman: 4_900_000,
      }),
    ]);

    expect(plans).toHaveLength(1);
    expect(plans[0]).toMatchObject({
      code: "basic",
      title: "عادی",
      price: 4_900_000,
      description: "برای شروع و مدیریت روزمره",
    });
    expect(plans[0]?.features.length).toBeGreaterThan(0);
  });
});

describe("getPlanPeriodPricing", () => {
  it("shows only the monthly API price for one month", () => {
    expect(
      getPlanPeriodPricing(4_900_000, { months: 1, discountPercent: 0 }),
    ).toEqual({ price: 4_900_000 });
  });

  it("applies the duration discount for longer periods", () => {
    expect(
      getPlanPeriodPricing(4_900_000, { months: 3, discountPercent: 5 }),
    ).toEqual({
      price: 13_965_000,
      originalPrice: 14_700_000,
      discountPercent: 5,
    });
  });
});
