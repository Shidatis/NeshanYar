import { useEffect, useState } from "react";
import type { UseFormReturn } from "react-hook-form";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

import { getPricingInitialValues } from "./PricingForm.defaults";
import {
  getPricingHydrationIssues,
  getPricingOptionIssues,
  mapPricingInputToFormValues,
  type PricingSavedInput,
} from "./PricingForm.hydration";
import {
  IDLE_HYDRATION,
  resolvePricingLoadView,
  type PricingHydrationState,
  type PricingLoadView,
} from "./PricingForm.loadView";
import type { PricingFormValues } from "./PricingForm.types";
import type { PricingOptionsState } from "./usePricingOptions";

type PriceCalculationDetailsResponse = {
  data: {
    id: string;
    // input برای پر کردن فرم؛ title فقط وقتی input عنوان ندارد
    title?: string | null;
    input: PricingSavedInput;
  };
};

/**
 * بارگذاری یک‌باره محاسبه قبلی در فرم و پاک کردن اطلاعات فرم.
 * منبع مقادیر همچنان خود فرم (react-hook-form) است.
 */
export const usePricingFormHydration = ({
  methods,
  priceCalculationId,
  options,
  fallbackTitle,
}: {
  methods: UseFormReturn<PricingFormValues>;
  priceCalculationId?: string | null;
  options: PricingOptionsState;
  // عنوان آیتم ذخیره‌شده پیش‌فاکتور (ویرایش آیتم)
  fallbackTitle?: string | null;
}): {
  view: PricingLoadView;
  // key بخش‌های فرم؛ با هر بارگذاری یا پاک کردن، ماژول‌ها remount می‌شوند
  sectionKey: string;
  clearForm: () => void;
} => {
  const { categories, currentConfig, isFreshConfigForValues, isConfigError } =
    options;

  const {
    data: detailsResponse,
    isLoading,
    isError,
    isFetching,
  } = useApiQuery<PriceCalculationDetailsResponse>({
    url: priceCalculationId
      ? GetApi.priceCalculationDetails.url(priceCalculationId)
      : "",

    queryKey: priceCalculationId
      ? GetApi.priceCalculationDetails.key(priceCalculationId)
      : ["pricing-calculation-detail", null],

    queryOptions: {
      enabled: !!priceCalculationId,
    },
  });

  const savedDetail = detailsResponse?.data;

  const [hydration, setHydration] =
    useState<PricingHydrationState>(IDLE_HYDRATION);

  useEffect(() => {
    // بازگشت به محاسبه جدید: فرم از مقادیر اولیه شروع شود
    if (!priceCalculationId) {
      if (hydration.id !== null) {
        methods.reset(getPricingInitialValues());
        // وضعیت بارگذاری هم‌زمان با reset فرم (store خارجی RHF) به‌روز می‌شود
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setHydration(IDLE_HYDRATION);
      }
      return;
    }

    // هر شناسه فقط یک بار؛ refetch یا rerender ویرایش کاربر را پاک نمی‌کند
    if (hydration.id === priceCalculationId) return;

    // پاسخ باید متعلق به همین شناسه درخواستی باشد
    if (!savedDetail || savedDetail.id !== priceCalculationId) return;

    if (!categories?.length) return;

    const issues = getPricingHydrationIssues(savedDetail.input, categories);

    if (issues.length > 0) {
      setHydration({
        id: priceCalculationId,
        status: "invalid",
        issues,
        configReady: false,
      });
      return;
    }

    // title فرم: عنوان input، سپس عنوان محاسبه، سپس عنوان آیتم پیش‌فاکتور
    const savedInput: PricingSavedInput = {
      ...savedDetail.input,
      title:
        savedDetail.input.title || savedDetail.title || fallbackTitle || null,
    };

    // reset کامل از مقادیر اولیه تازه؛ چیزی از شناسه قبلی باقی نمی‌ماند
    methods.reset(
      mapPricingInputToFormValues(
        savedInput,
        getPricingInitialValues(),
        categories,
      ),
    );

    setHydration({
      id: priceCalculationId,
      status: "done",
      issues: [],
      configReady: false,
    });
  }, [
    priceCalculationId,
    savedDetail,
    categories,
    hydration.id,
    methods,
    fallbackTitle,
  ]);

  // عنوان آیتم پیش‌فاکتور ممکن است بعد از اولین hydration برسد
  useEffect(() => {
    if (!priceCalculationId || hydration.status !== "done") return;
    if (hydration.id !== priceCalculationId) return;
    if (!fallbackTitle) return;

    const currentTitle = methods.getValues("title");
    if (currentTitle) return;

    methods.setValue("title", fallbackTitle, {
      shouldDirty: false,
      shouldValidate: false,
    });
  }, [
    priceCalculationId,
    hydration.status,
    hydration.id,
    fallbackTitle,
    methods,
  ]);

  useEffect(() => {
    if (
      hydration.status === "done" &&
      hydration.id === priceCalculationId &&
      !hydration.configReady &&
      isFreshConfigForValues &&
      currentConfig
    ) {
      // ثبت یک‌باره آماده‌بودن تنظیمات تازه برای همین شناسه
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHydration((prev) => ({
        ...prev,
        configReady: true,
        // هشدار گزینه‌های ناموجود؛ مقدار ذخیره‌شده جایگزین نمی‌شود
        issues: getPricingOptionIssues(methods.getValues(), currentConfig),
      }));
    }
  }, [
    hydration.status,
    hydration.id,
    hydration.configReady,
    priceCalculationId,
    isFreshConfigForValues,
    currentConfig,
    methods,
  ]);

  // پاک کردن اطلاعات فرم: بازگشت به مقادیر اولیه، نه مقادیر بارگذاری‌شده.
  // وضعیت hydration تغییر نمی‌کند، پس همان شناسه دوباره بارگذاری نمی‌شود.
  const [clearCount, setClearCount] = useState(0);

  const clearForm = () => {
    methods.reset(getPricingInitialValues());
    // remount ماژول‌ها تا refهای وابسته و فایل انتخاب‌شده داخلی هم پاک شوند
    setClearCount((count) => count + 1);
  };

  const view = resolvePricingLoadView({
    priceCalculationId,
    hydration,
    details: {
      isError,
      isLoading,
      isFetching,
      savedId: savedDetail?.id,
    },
    isConfigError,
  });

  return {
    view,
    sectionKey: `${hydration.id ?? "new"}-${clearCount}`,
    clearForm,
  };
};
