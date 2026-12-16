"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import type { PlanBillingPeriod, PlanCode } from "@/modules/public/home/pricing/plans";
import { IconAltArrowDown, IconAltArrowLeft } from "icons";
import { useState, type FormEvent } from "react";
import { ResponsiveModal } from "st/components/Modal";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import { formatTomanAmount } from "./walletDisplay";

/** Frontend mock until remaining-credit API/formula exists. */
export const MOCK_REMAINING_CREDIT_TOMAN = 600_000;

export type SubscriptionActivationPayload = {
  planCode: PlanCode;
  planTitle: string;
  price: number;
  billingMonths: PlanBillingPeriod;
  durationDays: number;
  currentPlanTitle: string;
  currentDaysLeft: number;
};

type ActivationMode = "now" | "later";

type SubscriptionActivationModalProps = {
  ref: ModalRefType;
  isPending?: boolean;
  onContinue: (payload: SubscriptionActivationPayload) => void;
};

function formatDaysLabel(days: number) {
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
      onOpen: () => setMode("now"),
    });
  const [mode, setMode] = useState<ActivationMode>("now");

  const credit = MOCK_REMAINING_CREDIT_TOMAN;
  const payableNow = payload
    ? Math.max(0, payload.price - credit)
    : 0;
  const isNow = mode === "now";
  const payable = payload
    ? isNow
      ? payableNow
      : payload.price
    : 0;
  const activationLabel = isNow
    ? "امروز"
    : `${String(payload?.currentDaysLeft ?? 0)} روز دیگر`;
  const warningText = isNow
    ? `پس از پرداخت موفق، اشتراک فعلی جایگزین می‌شود و دوره ${String(payload?.durationDays ?? 0)} روزه جدید از امروز آغاز خواهد شد.`
    : "پس از پرداخت موفق، اشتراک جدید پس از پایان اشتراک فعلی به‌صورت خودکار فعال می‌شود.";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!payload) return;
    onContinue(payload);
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

          <div className="bg-surface-default rounded-12r p-16x gap-12x flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="gap-4x order-3 flex flex-1 flex-col md:order-1">
              <span className="body-base text-font-neutral">اشتراک فعلی</span>
              <span className="heading-b6 text-font-brand">
                {payload.currentPlanTitle}
              </span>
              <span className="body-base text-font-neutral">
                مدت: {formatDaysLabel(payload.currentDaysLeft)}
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
                {payload.planTitle}
              </span>
              <span className="body-base text-font-neutral">
                مدت: {formatDaysLabel(payload.durationDays)}
              </span>
            </div>
          </div>

          <div className="gap-16x grid grid-cols-1 lg:grid-cols-[1.2fr_1fr]">
            <div className="gap-12x flex flex-col">
              <h3 className="heading-b6">نحوه فعال‌سازی</h3>
              <div className="gap-12x flex flex-col">
                <ActivationOptionCard
                  selected={isNow}
                  title="فعال‌سازی همین حالا"
                  description={`از امکانات اشتراک ${payload.planTitle} از همین امروز استفاده کنید. ارزش باقی‌مانده اشتراک فعلی از مبلغ خرید کسر می‌شود.`}
                  startLabel="امروز"
                  priceLabel={formatTomanAmount(payableNow)}
                  priceClassName="text-font-brand"
                  onSelect={() => setMode("now")}
                />
                <ActivationOptionCard
                  selected={!isNow}
                  title="رزرو برای بعد از پایان اشتراک فعلی"
                  description="تا پایان اشتراک فعلی از امکانات فعلی استفاده کنید؛ سپس اشتراک جدید به‌صورت خودکار فعال می‌شود."
                  startLabel={`${String(payload.currentDaysLeft)} روز دیگر`}
                  priceLabel={formatTomanAmount(payload.price)}
                  onSelect={() => setMode("later")}
                />
              </div>
            </div>

            <div className="border-border-subtle rounded-12r p-16x gap-16x flex flex-col border">
              <h3 className="heading-b6">خلاصه خرید</h3>

              <div className="gap-12x flex flex-col">
                <div className="body-base flex items-center justify-between gap-8x">
                  <span className="text-font-neutral">قیمت اشتراک جدید</span>
                  <span>{formatTomanAmount(payload.price)}</span>
                </div>

                {isNow ? (
                  <div className="body-base flex items-center justify-between gap-8x">
                    <span className="text-font-neutral">
                      اعتبار مانده از اشتراک فعلی
                    </span>
                    <span className="text-font-brand">
                      -{formatNumber(credit, "en")} تومان
                    </span>
                  </div>
                ) : null}

                <div className="body-base flex items-center justify-between gap-8x">
                  <span className="text-font-neutral">زمان فعال‌سازی</span>
                  <span>{activationLabel}</span>
                </div>

                <div className="body-base flex items-center justify-between gap-8x">
                  <span className="text-font-neutral">مدت اشتراک جدید</span>
                  <span>{formatDaysLabel(payload.durationDays)}</span>
                </div>
              </div>

              <div className="border-border-subtle gap-12x flex flex-col border-t border-dashed pt-12x">
                <div className="flex items-center justify-between gap-8x">
                  <span className="body-base text-font-neutral">
                    مبلغ قابل پرداخت
                  </span>
                  <span className="heading-b5 text-font-brand">
                    {formatTomanAmount(payable)}
                  </span>
                </div>

                <div className="bg-surface-accentSubtle text-font-accent rounded-8r p-12x body-base">
                  {warningText}
                </div>
              </div>
            </div>
          </div>

          <ModalFooter
            onOpenChange={(open) => {
              if (!open) close();
            }}
            submitButtonText="ادامه و پرداخت"
            isPending={isPending}
          />
        </form>
      ) : null}
    </ResponsiveModal>
  );
};

export default SubscriptionActivationModal;
