import { describe, expect, it } from "vitest";

import {
  IDLE_HYDRATION,
  resolvePricingLoadView,
  type PricingHydrationState,
} from "./PricingForm.loadView";

// فقط تصمیم نمایش؛ اجرای واقعی effectها و mount در مرورگر تأیید نشده است
const details = (overrides: Partial<{
  isError: boolean;
  isLoading: boolean;
  isFetching: boolean;
  savedId: string | null | undefined;
}> = {}) => ({
  isError: false,
  isLoading: false,
  isFetching: false,
  savedId: "A",
  ...overrides,
});

const hydrated = (
  overrides: Partial<PricingHydrationState> = {},
): PricingHydrationState => ({
  id: "A",
  status: "done",
  issues: [],
  configReady: true,
  ...overrides,
});

const view = (args: Partial<Parameters<typeof resolvePricingLoadView>[0]>) =>
  resolvePricingLoadView({
    priceCalculationId: "A",
    hydration: hydrated(),
    details: details(),
    isConfigError: false,
    ...args,
  });

describe("resolvePricingLoadView", () => {
  it("new form is ready immediately", () => {
    expect(
      view({
        priceCalculationId: null,
        hydration: IDLE_HYDRATION,
        details: details({ savedId: undefined }),
      }),
    ).toEqual({ kind: "ready", optionWarnings: [] });
  });

  it("waits while details load", () => {
    expect(
      view({
        hydration: IDLE_HYDRATION,
        details: details({ isLoading: true, isFetching: true, savedId: undefined }),
      }),
    ).toEqual({ kind: "loading" });
  });

  it("details request error is visible", () => {
    expect(view({ details: details({ isError: true }) }).kind).toBe("error");
  });

  it("missing details after loading is visible, not infinite loading", () => {
    expect(
      view({ hydration: IDLE_HYDRATION, details: details({ savedId: undefined }) }),
    ).toMatchObject({ kind: "error", message: "اطلاعات محاسبه قبلی دریافت نشد." });
  });

  it("response for another id is rejected", () => {
    expect(
      view({ hydration: IDLE_HYDRATION, details: details({ savedId: "B" }) }),
    ).toMatchObject({ kind: "error" });
  });

  it("keeps loading until hydrated id and fresh config are ready", () => {
    expect(view({ hydration: IDLE_HYDRATION })).toEqual({ kind: "loading" });
    expect(view({ hydration: hydrated({ configReady: false }) })).toEqual({
      kind: "loading",
    });
    // جابه‌جایی A -> B: تا بارگذاری B، فرم نمایش داده نمی‌شود
    expect(
      view({
        priceCalculationId: "B",
        hydration: hydrated(),
        details: details({ savedId: "B" }),
      }),
    ).toEqual({ kind: "loading" });
  });

  it("config error is visible instead of infinite loading", () => {
    expect(
      view({ hydration: hydrated({ configReady: false }), isConfigError: true }),
    ).toMatchObject({ kind: "error" });
    expect(view({ hydration: IDLE_HYDRATION, isConfigError: true })).toMatchObject({
      kind: "error",
    });
  });

  it("invalid saved input shows its issues", () => {
    expect(
      view({
        hydration: hydrated({ status: "invalid", issues: ["x"], configReady: false }),
      }),
    ).toMatchObject({ kind: "error", details: ["x"] });
  });

  it("ready with option warnings; refetch of the same id stays ready", () => {
    expect(view({ hydration: hydrated({ issues: ["w"] }) })).toEqual({
      kind: "ready",
      optionWarnings: ["w"],
    });
    expect(view({ details: details({ isFetching: true }) })).toEqual({
      kind: "ready",
      optionWarnings: [],
    });
  });

  it("config error after the form is ready does not hide the form", () => {
    expect(view({ isConfigError: true }).kind).toBe("ready");
  });

  it("waits for the proforma item before hydrating", () => {
    expect(
      view({
        hydration: IDLE_HYDRATION,
        details: details({ savedId: undefined }),
        itemInput: { pending: true, error: false, hasInput: false },
      }),
    ).toEqual({ kind: "loading" });
  });

  it("hydrates from the current proforma item input without the calculation request", () => {
    expect(
      view({
        details: details({
          isError: true,
          savedId: undefined,
        }),
        itemInput: { pending: false, error: false, hasInput: true },
      }),
    ).toEqual({ kind: "ready", optionWarnings: [] });
  });

  it("missing proforma item is visible", () => {
    expect(
      view({
        hydration: IDLE_HYDRATION,
        itemInput: { pending: false, error: true, hasInput: false },
      }),
    ).toMatchObject({
      kind: "error",
      message: "دریافت اطلاعات آیتم پیش‌فاکتور ناموفق بود.",
    });
  });
});
