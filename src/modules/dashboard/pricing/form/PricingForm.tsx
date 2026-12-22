"use client";
import PricingDiagnosticModal from "./PricingDiagnosticModal";
import PricingDocumentLimitModal from "./PricingDocumentLimitModal";
import UserProfileModal from "@/components/modals/UserProfileModal";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import LoadingSpinner from "st/components/LoadingSpinner";
import RForm from "st/components/Form/RForm";
import MaterialCategoryReset from "@/modules/dashboard/pricing/form/modules/material/MaterialCategoryReset";
import { useModalRef } from "st/hooks/ModalRef";

import MainInfo from "./components/MainInfo";
import BuildDetails from "./components/BuildDetails";
import Requirements from "./components/Requirements";
import DesignAndDescription from "./components/DesignAndDescription";
import OrderDetails from "./components/OrderDetails";

import type { PricingFormValues } from "./PricingForm.types";
import { getPricingInitialValues } from "./PricingForm.defaults";
import type { PricingSavedInput } from "./PricingForm.hydration";
import { usePricingOptions } from "./usePricingOptions";
import { usePricingFormHydration } from "./usePricingFormHydration";
import { usePricingSubmit } from "./usePricingSubmit";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const PricingErrorBox = ({
  message,
  details,
}: {
  message: string;
  details: string[];
}) => (
  <div className="p-16x text-font-default gap-8x flex flex-col">
    <p>{message}</p>
    {details.map((item) => (
      <p key={item} className="body-base">
        {item}
      </p>
    ))}
  </div>
);

const PricingForm = ({
  initialFileAddress,
  source,
  proformaId,
  itemId,
  priceCalculationId,
  itemTitle,
  salesOpportunityId,
  savedInput,
  waitForItemInput,
  itemInputPending,
  itemInputError,
}: {
  initialFileAddress?: string | null;
  source?: "project" | "opportunity" | "performa";
  proformaId?: string | null;
  itemId?: string | null;
  priceCalculationId?: string | null;
  itemTitle?: string | null;
  salesOpportunityId?: string | null;
  savedInput?: PricingSavedInput | null;
  waitForItemInput?: boolean;
  itemInputPending?: boolean;
  itemInputError?: boolean;
}) => {
  const { canOperate } = usePlanAccess();
  const canWritePricing = canOperate("pricing");
  const documentLimitRef = useModalRef();
  const profileRef = useModalRef();
  const openProfileAfterLimitRef = useRef(false);
  const methods = useForm<PricingFormValues>({
    defaultValues: { ...getPricingInitialValues(), fileAddress: initialFileAddress ?? null },
  });

  // تنظیمات قیمت‌گذاری بر اساس مقادیر فعلی فرم
  const options = usePricingOptions(methods);
  const { currentConfig } = options;

  // بارگذاری محاسبه قبلی و پاک کردن اطلاعات فرم
  const { view, sectionKey, clearForm } = usePricingFormHydration({
    methods,
    priceCalculationId,
    options,
    fallbackTitle: itemTitle,
    savedInput,
    waitForItemInput,
    itemInputPending,
    itemInputError,
  });

  // محاسبه و در حالت ویرایش، به‌روزرسانی آیتم پیش‌فاکتور
  const { onSubmit, isPending, submitBlockReason, diagnostic, dismissDiagnostic } = usePricingSubmit({
    source,
    proformaId,
    salesOpportunityId,
    itemId,
    currentConfig,
    onDocumentLimit: () => documentLimitRef.current.open(),
  });

  if (view.kind === "error") {
    return <PricingErrorBox message={view.message} details={view.details} />;
  }

  if (view.kind === "loading") {
    return <LoadingSpinner />;
  }

  return (
    <RForm
      methods={methods}
      onSubmit={onSubmit}
      className="p-16x gap-16x flex flex-col xl:flex-row"
    >
      <div
        // remount ماژول‌ها برای هر محاسبه یا پاک کردن، تا refهای «مقدار قبلی»
        // و فایل انتخاب‌شده داخلی از مقادیر فعلی فرم شروع شوند
        key={sectionKey}
        className="gap-16x flex w-full flex-col"
      >
        {view.optionWarnings.length > 0 && (
          <div className="p-16x rounded-10r border-border-subtle body-base text-font-default gap-4x flex flex-col border">
            <p>برخی مقادیر محاسبه قبلی در گزینه‌های فعلی پیدا نشدند:</p>
            {view.optionWarnings.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        )}

        <MaterialCategoryReset />

        <MainInfo />

        <BuildDetails currentConfig={currentConfig} />

        <Requirements config={currentConfig} />

        <DesignAndDescription salesOpportunityId={salesOpportunityId} />
      </div>

      <OrderDetails
        key={`order-${sectionKey}`}
        config={currentConfig}
        isPending={isPending}
        submitBlockReason={submitBlockReason}
        onClearForm={clearForm}
        isEditMode={source === "performa" && !!proformaId && !!itemId}
        canWritePricing={canWritePricing}
      />
      {diagnostic && (
        <PricingDiagnosticModal {...diagnostic} onClose={dismissDiagnostic} />
      )}
      <PricingDocumentLimitModal
        ref={documentLimitRef}
        onSubmitDocuments={() => {
          openProfileAfterLimitRef.current = true;
          documentLimitRef.current.close();
        }}
        onClosed={() => {
          if (!openProfileAfterLimitRef.current) return;
          openProfileAfterLimitRef.current = false;
          profileRef.current.open({ highlightLicense: true });
        }}
      />
      <UserProfileModal ref={profileRef} />
    </RForm>
  );
};

export default PricingForm;
