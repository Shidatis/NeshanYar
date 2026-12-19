// تصمیم نمایش فرم هنگام بارگذاری محاسبه قبلی (تابع خالص)

export type PricingHydrationState = {
  // شناسه محاسبه‌ای که فرم با آن reset شده؛ null یعنی فرم جدید
  id: string | null;
  status: "idle" | "done" | "invalid";
  issues: string[];
  // اولین تنظیمات تازه (غیر placeholder) برای مقادیر بارگذاری‌شده رسیده است
  configReady: boolean;
};

export const IDLE_HYDRATION: PricingHydrationState = {
  id: null,
  status: "idle",
  issues: [],
  configReady: false,
};

export type PricingLoadView =
  | { kind: "ready"; optionWarnings: string[] }
  | { kind: "loading" }
  | { kind: "error"; message: string; details: string[] };

export const resolvePricingLoadView = ({
  priceCalculationId,
  hydration,
  details,
  isConfigError,
  itemInput,
}: {
  priceCalculationId?: string | null;
  hydration: PricingHydrationState;
  details: {
    isError: boolean;
    isLoading: boolean;
    isFetching: boolean;
    savedId: string | null | undefined;
  };
  isConfigError: boolean;
  itemInput?: {
    pending: boolean;
    error: boolean;
    hasInput: boolean;
  };
}): PricingLoadView => {
  const error = (message: string, extra: string[] = []): PricingLoadView => ({
    kind: "error",
    message,
    details: extra,
  });

  // فرم جدید: بدون انتظار
  if (!priceCalculationId && !itemInput?.hasInput) {
    return { kind: "ready", optionWarnings: [] };
  }

  if (itemInput?.pending) {
    return { kind: "loading" };
  }

  if (itemInput?.error) {
    return error("دریافت اطلاعات آیتم پیش‌فاکتور ناموفق بود.");
  }

  const useItemInput = itemInput?.hasInput === true;

  if (!useItemInput) {
    if (details.isError) {
      return error("دریافت اطلاعات محاسبه قبلی ناموفق بود.");
    }

    const hasSaved = details.savedId != null;

    if (!details.isLoading && !details.isFetching && !hasSaved) {
      return error("اطلاعات محاسبه قبلی دریافت نشد.");
    }

    if (
      hasSaved &&
      !details.isFetching &&
      details.savedId !== priceCalculationId
    ) {
      return error("پاسخ دریافتی متعلق به محاسبه درخواست‌شده نیست.");
    }
  }

  const isCurrent = hydration.id === priceCalculationId;

  if (isConfigError && !isCurrent) {
    return error("دریافت تنظیمات قیمت‌گذاری ناموفق بود.");
  }

  if (isCurrent && hydration.status === "invalid") {
    return error(
      "محاسبه قبلی با گزینه‌های فعلی قابل بارگذاری نیست.",
      hydration.issues,
    );
  }

  // تا reset و رسیدن تنظیمات تازه، ماژول‌ها mount نشوند تا effectهای
  // پاک‌سازی وابسته مقادیر بارگذاری‌شده را تغییر کاربر حساب نکنند.
  if (!isCurrent || !hydration.configReady) {
    if (isConfigError) {
      return error("دریافت تنظیمات قیمت‌گذاری ناموفق بود.");
    }
    return { kind: "loading" };
  }

  return {
    kind: "ready",
    optionWarnings: hydration.status === "done" ? hydration.issues : [],
  };
};
