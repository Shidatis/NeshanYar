"use client";

import { useState } from "react";
import { IconArrowLeft, IconTarget } from "icons";
import Button from "st/components/Button";
import { GetApi } from "st/constants/api";
import { useSearchParams } from "next/navigation";
import { useApiQuery } from "st/hooks/useApi";
import { useRouter } from "next/navigation";
import { useModalRef } from "st/hooks/ModalRef";
import PricingForm from "@/modules/dashboard/pricing/form/PricingForm";
import { readPricingSavedInput } from "@/modules/dashboard/pricing/form/PricingForm.hydration";
import SalesOpportunitySelectionModal, {
  SelectedSalesOpportunity,
} from "./SalesOpportunitySelectionModal";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

export type PricingSource = "project" | "opportunity" | "performa";
type PricingSourceConfig = {
  url: (id: string) => string;
  key: (id: string) => readonly unknown[];
};

const isPricingSource = (value: string | null): value is PricingSource => {
  return value === "project" || value === "opportunity" || value === "performa";
};

const pricingSourceConfig = {
  project: {
    url: (id: string) => `/projects/${id}`,
    key: (id: string) => ["/projects", id],
  },

  opportunity: {
    url: (id: string) => GetApi.salesOpDetail.url(id),
    key: (id: string) => [...GetApi.salesOpDetail.key(id)],
  },

  performa: {
    url: (id: string) => GetApi.proforma.url(id),
    key: (id: string) => GetApi.proforma.key(id),
  },
} satisfies Record<PricingSource, PricingSourceConfig>;

const PricingPage = () => {
  const customerRef = useModalRef();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedSalesOpportunity, setSelectedSalesOpportunity] =
    useState<SelectedSalesOpportunity>(null);
  const { canOperate } = usePlanAccess();
  const canWritePricing = canOperate("pricing");

  const incomingFileAddress = searchParams.get("fileAddress")?.trim() || null;
  const sourceParam = searchParams.get("source");
  const id = searchParams.get("id");

  const source = isPricingSource(sourceParam) ? sourceParam : null;

  const itemId =
    source === "performa" ? (searchParams.get("ItemId") ?? null) : null;
  const priceCalculationId =
    source === "performa"
      ? (searchParams.get("priceCalculationId") ?? null)
      : null;

  const config = source ? pricingSourceConfig[source] : null;
  const isDirectEntry = !sourceParam && !id;

  const hasSource = !!config && !!id;

  const hasInvalidParams = !isDirectEntry && !hasSource;

  const { data: sourceData, isError: sourceError } = useApiQuery<{ data: any }>(
    {
      url: hasSource ? config.url(id) : "",
      queryKey: hasSource ? config.key(id) : ["pricing-direct"],
      queryOptions: {
        enabled: hasSource,
      },
    },
  );

  const linkedOpportunity =
    source === "performa" ? sourceData?.data?.opportunity : null;
  const canSelectOpportunity =
    isDirectEntry ||
    (source === "performa" && !!sourceData?.data && !linkedOpportunity?.id);
  const chosenOpportunity = canSelectOpportunity
    ? selectedSalesOpportunity
    : null;
  const salesOpportunityId =
    source === "opportunity"
      ? id
      : (linkedOpportunity?.id ?? chosenOpportunity?.id ?? null);
  const opportunityName =
    linkedOpportunity?.title ??
    chosenOpportunity?.title ??
    (canSelectOpportunity
      ? "ابتدا یک فرصت فروش انتخاب کنید."
      : source !== "performa"
        ? sourceData?.data?.title
        : null);
  const customerName = chosenOpportunity
    ? (chosenOpportunity.customer?.fullName ?? "---")
    : isDirectEntry
      ? "---"
      : (sourceData?.data?.customer?.fullName ??
        sourceData?.data?.customerName ??
        "---");

  const isPerformaItemEdit = source === "performa" && !!itemId;
  const editedItem = itemId
    ? sourceData?.data?.items?.find(
        (item: { id?: string; title?: string; calculationInput?: unknown }) =>
          item.id === itemId,
      )
    : undefined;
  // عنوان آیتم ذخیره‌شده پیش‌فاکتور برای پر کردن title فرم در ویرایش
  const itemTitle: string | null = editedItem?.title ?? null;
  const savedInput = readPricingSavedInput(editedItem?.calculationInput);
  const itemInputPending = isPerformaItemEdit && !sourceData && !sourceError;
  const itemInputError =
    isPerformaItemEdit && (sourceError || (!!sourceData && !editedItem));

  const hasOpportunity = !!salesOpportunityId;

  if (hasInvalidParams) {
    return (
      <div className="gap-16x flex min-h-[300px] flex-col items-center justify-center">
        <p className="body-base text-font-default">
          اطلاعات ورودی صفحه قیمت‌گذاری نامعتبر است.
        </p>

        <Button
          onPress={() => router.replace("/dashboard/pricing")}
          color="error"
        >
          شروع قیمت‌گذاری جدید
        </Button>
      </div>
    );
  }

  return (
    <div className="">
      <div className="p-16x flex w-full justify-center shadow-md md:hidden">
        <Button
          variant="outlined"
          color="ghost"
          size="lg"
          className="w-full"
          iconLeft={<IconArrowLeft width={24} height={24} />}
          onClick={() => router.back()}
        >
          بازگشت
        </Button>
      </div>
      <div className="gap-32x py-32x lg:gap-16x px-16x flex flex-col">
        <div className="gap-16x flex flex-col">
          <div className="gap-16x flex flex-row items-center justify-between">
            <div className="gap-8x text-font-default flex flex-col">
              <div className="gap-8x flex flex-row items-center ">
                <IconTarget width={24} height={24} />
                <h5 className="heading-b5">قیمت گذاری</h5>
              </div>
              <p className="body-base">
                قیمت نهایی سفارش را بر اساس مشخصات، متریال و نیازهای مشتری
                محاسبه و برای ارسال یا ذخیره آماده کنید.
              </p>
            </div>
            <Button
              variant="outlined"
              color="ghost"
              size="lg"
              className="hidden md:block"
              iconLeft={<IconArrowLeft width={24} height={24} />}
              onClick={() => router.back()}
            >
              بازگشت
            </Button>
          </div>
          <div className="divide-border-subtle rounded-12r border-border-subtle divide-y border">
            <div className="gap-8x p-16x text-font-default flex flex-col">
              <h6 className="heading-b6">مشتری و فرصت فروش</h6>
              <p className="body-base">
                {source === "performa"
                  ? "این قیمت به پیش‌فاکتور فعلی اضافه می‌شود. انتخاب فرصت فروش اختیاری است."
                  : "این قیمت مستقیماً به پیش‌فاکتور مشتری و فرصت متصل می‌شود."}
              </p>
            </div>
            <div className="gap-16x rounded-10r p-16x">
              <div className="gap-16x p-16x rounded-10r bg-surface-brandSubtle flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="gap-4x flex flex-col">
                  <h5 className="heading-b5 text-font-default">
                    {hasOpportunity
                      ? `فرصت فروش: ${opportunityName}`
                      : source === "performa"
                        ? "فرصت فروش انتخاب نشده"
                        : opportunityName}
                  </h5>
                  {(hasOpportunity || source === "performa") && (
                    <p className="body-base text-font-neutral">
                      {`مشتری: ${customerName}`}
                    </p>
                  )}
                </div>
                {canSelectOpportunity && (
                  <Button
                    size="lg"
                    onPress={() => customerRef.current.open()}
                    planLocked={!canWritePricing}
                    planFeature="pricing"
                  >
                    {hasOpportunity ? "تغییر فرصت فروش" : "انتخاب فرصت فروش"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {canSelectOpportunity && (
        <SalesOpportunitySelectionModal
          ref={customerRef}
          opportunityName={chosenOpportunity?.title}
          customerName={chosenOpportunity?.customer?.fullName}
          customerPhone={chosenOpportunity?.customer?.primaryPhone}
          onSelect={setSelectedSalesOpportunity}
        />
      )}
      <PricingForm
        key={priceCalculationId ?? incomingFileAddress ?? "new"}
        initialFileAddress={!priceCalculationId ? incomingFileAddress : null}
        source={source ?? undefined}
        proformaId={source === "performa" ? id : null}
        salesOpportunityId={salesOpportunityId}
        itemId={itemId}
        priceCalculationId={priceCalculationId}
        itemTitle={itemTitle}
        savedInput={savedInput}
        waitForItemInput={isPerformaItemEdit}
        itemInputPending={itemInputPending}
        itemInputError={itemInputError}
      />
    </div>
  );
};

export default PricingPage;
