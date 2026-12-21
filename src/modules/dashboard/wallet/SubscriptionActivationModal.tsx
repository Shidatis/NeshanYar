"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import type { PlanBillingPeriod, PlanCode } from "@/modules/public/home/pricing/plans";
import { IconAltArrowDown, IconAltArrowLeft } from "icons";
import { useState, type FormEvent } from "react";
import LoadingSpinner from "st/components/LoadingSpinner";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi } from "st/constants/api";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { cn } from "st/utils/utils";
import type {
  CheckoutPreviewResponse,
  SubscriptionActivation,
} from "./wallet.types";
import { formatTomanAmount, WALLET_PLACEHOLDER } from "./walletDisplay";

const PLAN_STRENGTH: Record<string, number> = {
  free: 0,
  basic: 1,
  advanced: 2,
  professional: 3,
};

export type SubscriptionActivationPayload = {
  planCode: PlanCode;
  planTitle: string;
  billingMonths: PlanBillingPeriod;
  listPriceToman: number;
  durationDays: number;
  currentPlanCode: string;
  currentPlanTitle: string;
  currentDaysLeft: number;
  workspaceId?: string;
};

type SubscriptionActivationModalProps = {
  ref: ModalRefType;
  isPending?: boolean;
  onContinue: (
    payload: SubscriptionActivationPayload,
    activation: SubscriptionActivation,
  ) => void;
};

function isPurchasedPlanWeaker(currentPlanCode: string, purchasedPlanCode: string) {
  const current = PLAN_STRENGTH[currentPlanCode];
  const purchased = PLAN_STRENGTH[purchasedPlanCode];
  if (current == null || purchased == null) return false;
  return purchased < current;
}

function formatDaysLabel(days: number | null | undefined) {
  if (days == null || Number.isNaN(days)) return WALLET_PLACEHOLDER;
  return `${String(days)} روز`;
}

function ActivationOptionCard({
  selected,
  title,
  description,
  startLabel,
  priceLabel,
  priceClassName,
  onSelect,
}: {
  selected: boolean;
  title: string;
  description: string;
  startLabel: string;
  priceLabel: string;
  priceClassName?: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "rounded-12r p-16x gap-12x flex w-full flex-col border text-start transition-colors",
        selected
          ? "border-border-brand bg-surface-brandSubtle"
          : "border-border-subtle bg-surface-defaultWhite",
      )}
    >
      <div className="gap-8x flex items-start justify-between">
        <div className="gap-4x flex min-w-0 flex-1 flex-col">
          <span className="heading-b6 text-font-default">{title}</span>
          <p className="body-base text-font-neutral">{description}</p>
        </div>
        <span
          aria-hidden
          className={cn(
            "mt-4x flex size-5 shrink-0 items-center justify-center rounded-full border",
            selected
              ? "border-border-brand bg-primary-500"
              : "border-border-strong bg-surface-defaultWhite",
          )}
        >
          {selected ? (
            <span className="size-2 rounded-full bg-white" />
          ) : null}
        </span>
      </div>

      <div className="gap-8x flex flex-wrap items-center justify-between">
        <span className="body-base text-font-neutral">
          زمان شروع: {startLabel}
        </span>
        <span className={cn("heading-b6", priceClassName)}>{priceLabel}</span>
      </div>
    </button>
  );
}

const SubscriptionActivationModal = ({
  ref,
  isPending,
  onContinue,
}: SubscriptionActivationModalProps) => {
  const { isOpen, setIsOpen, payload, close } =
    useModalController<SubscriptionActivationPayload>({
      ref,
      onOpen: (data) => {
        const canActivateNow = data
          ? !isPurchasedPlanWeaker(data.currentPlanCode, data.planCode)
          : true;
        setMode(canActivateNow ? "now" : "after_current");
      },
    });
  const [mode, setMode] = useState<SubscriptionActivation>("now");

  const canActivateNow = payload
    ? !isPurchasedPlanWeaker(payload.currentPlanCode, payload.planCode)
    : false;
  const shouldFetchNowPreview = isOpen && !!payload && canActivateNow;

  const previewQuery = useApiQuery<CheckoutPreviewResponse>({
    url: GetApi.subscriptionCheckoutPreview.url,
    queryKey: [
      ...GetApi.subscriptionCheckoutPreview.key,
      payload?.planCode,
      payload?.billingMonths,
      payload?.workspaceId,
      "now",
    ],
    params: shouldFetchNowPreview
      ? {
          planCode: payload.planCode,
          months: payload.billingMonths,
          activation: "now",
          ...(payload.workspaceId ? { workspaceId: payload.workspaceId } : {}),
        }
      : undefined,
    queryOptions: { enabled: shouldFetchNowPreview },
  });

  const preview = canActivateNow ? previewQuery.data?.data : undefined;
  const isNow = canActivateNow && mode === "now";
  const previewNeeded = canActivateNow;
  const previewReady = !previewNeeded || !!preview;
  const previewLoading = previewNeeded && previewQuery.isLoading;

  const currentPlanTitle =
    preview?.current.planTitle || payload?.currentPlanTitle || WALLET_PLACEHOLDER;
  const currentDaysLeft =
    preview?.current.remainingDays ?? payload?.currentDaysLeft;
  const selectedPlanTitle =
    preview?.planTitle || payload?.planTitle || WALLET_PLACEHOLDER;
  const durationDays = preview?.durationDays ?? payload?.durationDays;
  const listPriceToman = preview?.listPriceToman ?? payload?.listPriceToman;
  const afterPayableToman = listPriceToman;
  const nowPayableToman = preview?.payableToman;
  const payableToman = isNow ? nowPayableToman : afterPayableToman;

  const activationLabel = isNow
    ? "امروز"
    : `${formatDaysLabel(currentDaysLeft)} دیگر`;
  const warningText = isNow
    ? `پس از پرداخت موفق، اشتراک فعلی جایگزین می‌شود و دوره ${formatDaysLabel(durationDays)} جدید از امروز آغاز خواهد شد.`
    : "پس از پرداخت موفق، اشتراک جدید پس از پایان اشتراک فعلی به‌صورت خودکار فعال می‌شود.";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!payload || !previewReady) return;
    onContinue(payload, isNow ? "now" : "after_current");
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[960px]"
      modalName="subscription-activation"
    >
      {payload ? (
        <form onSubmit={handleSubmit} className="gap-16x flex flex-col">
          <ModalHeader
            title="زمان فعال‌سازی اشتراک جدید"
            description="انتخاب کنید اشتراک جدید از چه زمانی در حساب شما فعال شود."
            onOpenChange={setIsOpen}
          />

          {previewLoading && !preview ? (
            <LoadingSpinner fullPage={false} className="min-h-40 w-full" />
          ) : previewQuery.isError && previewNeeded && !preview ? (
            <p className="body-base text-font-error text-center">
              پیش‌نمایش قیمت دریافت نشد. دوباره تلاش کنید.
            </p>
          ) : (
            <>
              <div className="bg-surface-default rounded-12r p-16x gap-12x flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="gap-4x order-3 flex flex-1 flex-col md:order-1">
                  <span className="body-base text-font-neutral">اشتراک فعلی</span>
                  <span className="heading-b6 text-font-brand">
                    {currentPlanTitle}
                  </span>
                  <span className="body-base text-font-neutral">
                    مدت: {formatDaysLabel(currentDaysLeft)}
                  </span>
                </div>

                <div className="text-font-brand order-2 flex items-center justify-center">
                  <IconAltArrowLeft
                    width={24}
                    height={24}
                    className="hidden md:block"
                  />
                  <IconAltArrowDown width={24} height={24} className="md:hidden" />
                </div>

                <div className="gap-4x order-1 flex flex-1 flex-col md:order-3 md:items-end md:text-end">
                  <span className="body-base text-font-neutral">اشتراک انتخابی</span>
                  <span className="heading-b6 text-font-brand">
                    {selectedPlanTitle}
                  </span>
                  <span className="body-base text-font-neutral">
                    مدت: {formatDaysLabel(durationDays)}
                  </span>
                </div>
              </div>

              <div className="gap-16x grid grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
                <div className="gap-12x flex flex-col">
                  <h3 className="heading-b6">نحوه فعال‌سازی</h3>
                  <div className="gap-12x flex flex-col">
                    {canActivateNow ? (
                      <ActivationOptionCard
                        selected={isNow}
                        title="فعال‌سازی همین حالا"
                        description={`از امکانات اشتراک ${selectedPlanTitle} از همین امروز استفاده کنید. ارزش باقی‌مانده اشتراک فعلی از مبلغ خرید کسر می‌شود.`}
                        startLabel="امروز"
                        priceLabel={formatTomanAmount(nowPayableToman)}
                        priceClassName="text-font-brand"
                        onSelect={() => setMode("now")}
                      />
                    ) : null}
                    <ActivationOptionCard
                      selected={!isNow}
                      title="رزرو برای بعد از پایان اشتراک فعلی"
                      description="تا پایان اشتراک فعلی از امکانات فعلی استفاده کنید؛ سپس اشتراک جدید به‌صورت خودکار فعال می‌شود."
                      startLabel={`${formatDaysLabel(currentDaysLeft)} دیگر`}
                      priceLabel={formatTomanAmount(afterPayableToman)}
                      onSelect={() => setMode("after_current")}
                    />
                  </div>
                </div>

                <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border">
                  <h3 className="heading-b6">خلاصه خرید</h3>

                  <div className="gap-12x flex flex-col">
                    <div className="body-base flex items-center justify-between gap-8x">
                      <span className="text-font-neutral">قیمت اشتراک جدید</span>
                      <span>{formatTomanAmount(listPriceToman)}</span>
                    </div>

                    {isNow ? (
                      <div className="body-base flex items-center justify-between gap-8x">
                        <span className="text-font-neutral">
                          اعتبار مانده از اشتراک فعلی
                        </span>
                        <span className="text-font-brand">
                          -{formatTomanAmount(preview?.remainingCreditToman)}
                        </span>
                      </div>
                    ) : null}

                    <div className="body-base flex items-center justify-between gap-8x">
                      <span className="text-font-neutral">زمان فعال‌سازی</span>
                      <span>{activationLabel}</span>
                    </div>

                    <div className="body-base flex items-center justify-between gap-8x">
                      <span className="text-font-neutral">مدت اشتراک جدید</span>
                      <span>{formatDaysLabel(durationDays)}</span>
                    </div>
                  </div>

                  <div className="border-border-subtle gap-12x flex flex-col border-t border-dashed pt-12x">
                    <div className="flex items-center justify-between gap-8x">
                      <span className="body-base text-font-neutral">
                        مبلغ قابل پرداخت
                      </span>
                      <span className="heading-b5 text-font-brand">
                        {formatTomanAmount(payableToman)}
                      </span>
                    </div>

                    <div className="bg-surface-accentSubtle text-font-accent rounded-8r p-12x body-base">
                      {warningText}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <ModalFooter
            onOpenChange={(open) => {
              if (!open) close();
            }}
            submitButtonText="ادامه و پرداخت"
            isPending={isPending}
            isDisabled={!previewReady || previewLoading}
          />
        </form>
      ) : null}
    </ResponsiveModal>
  );
};

export default SubscriptionActivationModal;
