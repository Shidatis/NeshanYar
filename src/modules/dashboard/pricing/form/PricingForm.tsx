"use client";
import { useEffect, useRef, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";

import LoadingSpinner from "st/components/LoadingSpinner";
import RForm from "st/components/Form/RForm";
import MainInfo from "./components/MainInfo";
import BuildDetails from "./components/BuildDetails";
import OrderDetails from "./components/OrderDetails";
import DesignAndDescription from "./components/DesignAndDescription";

import type {
  PricingConfigResponse,
  PricingFormValues,
} from "./PricingForm.types";
import {
  getPricingHydrationIssues,
  getPricingOptionIssues,
  mapPricingInputToFormValues,
  type PricingSavedInput,
} from "./PricingForm.hydration";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";
import { useToast } from "st/hooks/useToast";
import type { PricingResultResponse } from "./result/PricingResult.types";
import {
  resolvePricingSubmitMode,
  runPricingSubmit,
  type PricingCalculationPayload,
  type ProformaItemUpdateBody,
} from "./PricingSubmit";

import MaterialCategoryReset from "@/modules/dashboard/pricing/form/modules/material/MaterialCategoryReset";

import { buildPricingPayload } from "./Pricing.payload";
import { getPricingInitialValues } from "./PricingForm.defaults";

import Requirements from "./components/Requirements";
import { useRouter } from "next/navigation";
import { PricingSource } from "../PricingPage";

function getRedirectRoute(source: PricingSource, id: string): string {
  switch (source) {
    case "project":
      return `/dashboard/projects/${id}`; // adjust to your actual route
    case "opportunity":
      return `/dashboard/opportunity/${id}?tab=proformas`;
    case "performa":
      return `/dashboard/performa-invoices/form?id=${id}`;
    default: {
      const _exhaustive: never = source;
      throw new Error(`Unhandled redirect source: ${_exhaustive}`);
    }
  }
}

const getInitialValues = getPricingInitialValues;

// وضعیت بارگذاری محاسبه قبلی (منبع مقادیر همچنان خود فرم است)
type HydrationState = {
  // شناسه محاسبه‌ای که فرم با آن reset شده؛ null یعنی فرم جدید
  id: string | null;
  status: "idle" | "done" | "invalid";
  issues: string[];
  // اولین تنظیمات تازه (غیر placeholder) برای مقادیر بارگذاری‌شده رسیده است
  configReady: boolean;
};

const IDLE_HYDRATION: HydrationState = {
  id: null,
  status: "idle",
  issues: [],
  configReady: false,
};

const PricingForm = ({
  source,
  proformaId,
  itemId,
  priceCalculationId,
}: {
  source?: "project" | "opportunity" | "performa";
  proformaId?: string | null;
  itemId?: string | null;
  priceCalculationId?: string | null;
}) => {
  const router = useRouter();
  const methods = useForm<PricingFormValues>({
    defaultValues: getInitialValues(),
  });
  const {
    data: previousPriceCalculationDetails,
    isLoading,
    isError,
    isFetching: isDetailsFetching,
  } = useApiQuery<{
    data: {
      id: string;
      input: PricingSavedInput;
    };
  }>({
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

  const redirectRoute: string = source
    ? getRedirectRoute(source, proformaId)
    : "/dashboard/pricing";
  // -----------------------------------------
  // مقادیر انتخاب‌شده
  // -----------------------------------------

  const boardType = useWatch({
    control: methods.control,
    name: "boardType",
  });

  const layerMode = useWatch({
    control: methods.control,
    name: "layerMode",
  });

  const layer1MaterialName = useWatch({
    control: methods.control,
    name: "modules.material.layer1.material.materialName",
  });

  const layer2MaterialName = useWatch({
    control: methods.control,
    name: "modules.material.layer2.material.materialName",
  });

  const category = boardType?.id ?? null;

  // ارسال لایه دوم فقط در حالت Double
  const effectiveLayer2MaterialName =
    layerMode === "Double" ? layer2MaterialName : null;

  // -----------------------------------------
  // دریافت تنظیمات قیمت‌گذاری
  // -----------------------------------------

  const {
    data,
    isPlaceholderData: isConfigPlaceholder,
    isError: isConfigError,
  } = useApiQuery<PricingConfigResponse>({
    url: GetApi.options.url,

    queryKey: [
      GetApi.options.key,
      category,
      layerMode,
      layer1MaterialName,
      effectiveLayer2MaterialName,
    ],

    params: {
      category: category ?? undefined,
      layerMode: layerMode ?? undefined,
      layer1MaterialName: layer1MaterialName ?? undefined,
      layer2MaterialName: effectiveLayer2MaterialName ?? undefined,
    },

    queryOptions: {
      enabled: !!category && !!layerMode,
      placeholderData: keepPreviousData,
    },
  });

  const configData = data?.data;

  const currentConfig =
    configData?.selectedCategory === category ? configData : null;

  const [hydration, setHydration] = useState<HydrationState>(IDLE_HYDRATION);

  const savedDetail = previousPriceCalculationDetails?.data;
  const categories = configData?.categories;

  useEffect(() => {
    // بازگشت به محاسبه جدید: فرم از مقادیر اولیه شروع شود
    if (!priceCalculationId) {
      if (hydration.id !== null) {
        methods.reset(getInitialValues());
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

    // reset کامل از مقادیر اولیه تازه؛ چیزی از شناسه قبلی باقی نمی‌ماند
    methods.reset(
      mapPricingInputToFormValues(
        savedDetail.input,
        getInitialValues(),
        categories,
      ),
    );

    setHydration({
      id: priceCalculationId,
      status: "done",
      issues: [],
      configReady: false,
    });
  }, [priceCalculationId, savedDetail, categories, hydration.id, methods]);

  // تنظیمات تازه (نه placeholder قبلی) برای مقادیر بارگذاری‌شده
  // useWatch باید با مقادیر واقعی فرم پس از reset هم‌گام شده باشد
  const formValuesSnapshot = methods.getValues();
  const isWatchInSync =
    category === (formValuesSnapshot.boardType?.id ?? null) &&
    layerMode === formValuesSnapshot.layerMode &&
    layer1MaterialName ===
      formValuesSnapshot.modules.material.layer1.material.materialName &&
    layer2MaterialName ===
      formValuesSnapshot.modules.material.layer2.material.materialName;

  const isFreshConfigForValues =
    !!currentConfig && !isConfigPlaceholder && isWatchInSync;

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

  // -----------------------------------------
  // محاسبه قیمت
  // -----------------------------------------

  const { showToast } = useToast();

  // فقط محاسبه؛ redirect پس از پایان کل جریان انجام می‌شود
  const calculateMutation = useApiMutation<
    PricingResultResponse,
    PricingCalculationPayload
  >({
    url: SendApi.calculatePrice,
    successMessage: "قیمت محاسبه شد",
    successVariant: "info",
    method: "POST",
    invalidateQueries: [GetApi.proformas.key, GetApi.proforma.key(proformaId)],
  });

  // ویرایش آیتم موجود پیش‌فاکتور: PATCH /proformas/{id}/items/{itemId}
  const updateItemMutation = useApiMutation<unknown, ProformaItemUpdateBody>({
    url: "",
    method: "PATCH",
    successMessage: "آیتم پیش‌فاکتور به‌روزرسانی شد",
    invalidateQueries: [GetApi.proformas.key, GetApi.proforma.key(proformaId)],
  });

  // جلوگیری از ارسال دوباره تا پایان هر دو مرحله یا خطا
  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [clearCount, setClearCount] = useState(0);

  const handleClearForm = () => {
    methods.reset(getInitialValues());
    // remount ماژول‌ها تا refهای وابسته و فایل انتخاب‌شده داخلی هم پاک شوند
    setClearCount((count) => count + 1);
  };
  const isPending =
    isSubmitting || calculateMutation.isPending || updateItemMutation.isPending;

  const onSubmit = async (values: PricingFormValues) => {
    if (submittingRef.current) return;

    if (!currentConfig) {
      console.error("تنظیمات قیمت‌گذاری دریافت نشده است.");
      return;
    }

    const mode = resolvePricingSubmitMode({ source, proformaId, itemId });

    if (mode.kind === "invalid") {
      showToast({ type: "error", content: mode.reason, duration: 3000 });
      return;
    }

    let payload: PricingCalculationPayload;

    try {
      // payload و saveTarget در هر دو حالت بدون تغییر
      payload = buildPricingPayload(values, currentConfig, {
        source,
        id: proformaId,
      });
    } catch (error) {
      showToast({
        type: "error",
        content: (error as Error).message,
        duration: 3000,
      });
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await runPricingSubmit({
        mode,
        payload,
        calculate: (body) =>
          calculateMutation.mutateAsync({
            url: SendApi.calculatePrice,
            body,
          }),
        updateItem: (targetProformaId, targetItemId, body) =>
          updateItemMutation.mutateAsync({
            url: SendApi.updateProformasPriceCalculation(
              targetProformaId,
              targetItemId,
            ),
            body,
          }),
      });

      router.push(redirectRoute);
    } catch (error) {
      // خطاهای API را useApiMutation نمایش داده است؛ مقادیر فرم حفظ می‌شود
      if ((error as { kind?: string })?.kind === "missing-calculation-id") {
        showToast({
          type: "error",
          content: (error as Error).message,
          duration: 3000,
        });
      }

      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  // console.log("Pricing:", pricingResult);
  // -----------------------------------------
  // Render
  // -----------------------------------------

  const needsHydration = !!priceCalculationId;

  const errorBox = (message: string, details: string[] = []) => (
    <div className="p-16x text-font-default gap-8x flex flex-col">
      <p>{message}</p>
      {details.map((item) => (
        <p key={item} className="body-base">
          {item}
        </p>
      ))}
    </div>
  );

  if (needsHydration) {
    if (isError) {
      return errorBox("دریافت اطلاعات محاسبه قبلی ناموفق بود.");
    }

    if (!isLoading && !isDetailsFetching && !savedDetail) {
      return errorBox("اطلاعات محاسبه قبلی دریافت نشد.");
    }

    if (
      savedDetail &&
      !isDetailsFetching &&
      savedDetail.id !== priceCalculationId
    ) {
      return errorBox("پاسخ دریافتی متعلق به محاسبه درخواست‌شده نیست.");
    }

    if (isConfigError && hydration.id !== priceCalculationId) {
      return errorBox("دریافت تنظیمات قیمت‌گذاری ناموفق بود.");
    }

    if (hydration.id === priceCalculationId && hydration.status === "invalid") {
      return errorBox(
        "محاسبه قبلی با گزینه‌های فعلی قابل بارگذاری نیست.",
        hydration.issues,
      );
    }

    // تا reset و رسیدن تنظیمات تازه، ماژول‌ها mount نشوند تا effectهای
    // پاک‌سازی وابسته مقادیر بارگذاری‌شده را تغییر کاربر حساب نکنند.
    if (hydration.id !== priceCalculationId || !hydration.configReady) {
      if (isConfigError) {
        return errorBox("دریافت تنظیمات قیمت‌گذاری ناموفق بود.");
      }
      return <LoadingSpinner />;
    }
  }

  const optionWarnings =
    needsHydration && hydration.status === "done" ? hydration.issues : [];

  return (
    <>
      <RForm
        methods={methods}
        onSubmit={onSubmit}
        className="p-16x gap-16x flex flex-col xl:flex-row"
      >
        <div
          // remount ماژول‌ها برای هر محاسبه تا refهای «مقدار قبلی» از مقادیر بارگذاری‌شده شروع شوند
          key={`${hydration.id ?? "new"}-${clearCount}`}
          className="gap-16x flex w-full flex-col"
        >
          {optionWarnings.length > 0 && (
            <div className="p-16x rounded-10r border-border-subtle body-base text-font-default gap-4x flex flex-col border">
              <p>برخی مقادیر محاسبه قبلی در گزینه‌های فعلی پیدا نشدند:</p>
              {optionWarnings.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          )}

          <MaterialCategoryReset />

          <MainInfo />

          <BuildDetails currentConfig={currentConfig} />

          <Requirements config={currentConfig} />

          <DesignAndDescription />
        </div>

        <OrderDetails
          key={`order-${hydration.id ?? "new"}-${clearCount}`}
          config={currentConfig}
          isPending={isPending}
          onClearForm={handleClearForm}
        />
      </RForm>
    </>
  );
};

export default PricingForm;
