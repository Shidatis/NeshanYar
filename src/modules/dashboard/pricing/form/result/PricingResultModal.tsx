
"use client";

import { useState } from "react";

import ResponsiveModal from "st/components/Modal/ResponsiveModal";
import { IconClose } from "icons";

import type {
  PricingModuleKey,
  PricingResult,
} from "./PricingResult.types";
import Button from "st/components/Button";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  result: PricingResult | null;
};

const moduleLabels: Record<PricingModuleKey, string> = {
  material: "متریال",
  edge: "لبه",
  smd: "SMD",
  metals: "فلزات",
  pvc: "PVC",
  glue: "چسب",
  crystal: "کریستال",
  paint: "رنگ",
  wood: "چوب",
  vacuumWage: "دستمزد وکیوم",
  cutSpecific: "هزینه اختصاصی برش",
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(value);

const PricingResultModal = ({
  isOpen,
  onClose,
  result,
}: Props) => {
  const [showTechnicalDetails, setShowTechnicalDetails] =
    useState(false);

  if (!result) return null;

  const moduleEntries = Object.entries(result.modules) as [
    PricingModuleKey,
    number
  ][];

  return (
    <ResponsiveModal isOpen={isOpen} onOpenChange={onClose}>
      <div className="flex flex-col gap-16x p-16x">

        {/* عنوان مودال */}
        <div className="flex items-center justify-between gap-16x">
          <h6 className="heading-b6 text-font-default">
            نتیجه محاسبه قیمت
          </h6>

          <IconClose
            onClick={onClose}
            className="cursor-pointer"
          />
        </div>

        {/* اطلاعات تابلو */}
        <div className="flex items-center justify-between gap-16x">
          <div className="flex flex-col gap-4x border-b border-border-subtle pb-8x">
            <span className="body-base text-font-neutral">
              نوع تابلو
            </span>
            <span className="body-base text-font-default">
              {result.categoryDisplayName}
            </span>
          </div>

          <div className="flex flex-col gap-4x border-b border-border-subtle pb-8x">
            <span className="body-base text-font-neutral">
              مدل اجرا
            </span>
            <span className="body-base text-font-default">
              {result.layerModeDisplayName}
            </span>
          </div>
        </div>

        {/* مبلغ نهایی */}
        <div className="flex flex-col items-center gap-8x rounded-12r bg-surface-subtle p-24x">
          <span className="body-base text-font-neutral">
            مبلغ کل محاسبه‌شده
          </span>

          <span className="heading-b4 text-font-default">
            {formatPrice(result.grandTotal)}
          </span>
        </div>

        {/* ریز هزینه ماژول‌ها */}
        <div className="flex flex-col gap-12x">
          <h6 className="heading-b6 text-font-default">
            ریز هزینه‌ها
          </h6>

          {moduleEntries.map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-12x border-b border-border-subtle pb-8x last:border-b-0 last:pb-0"
            >
              <span className="body-base text-font-neutral">
                {moduleLabels[key]}
              </span>

              <span className="body-base text-font-default">
                {formatPrice(value)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-16x">
          <span className="heading-b6 text-font-default">
            جمع کل
          </span>

          <span className="heading-b5 text-font-default">
            {formatPrice(result.grandTotal)}
          </span>
        </div>

        {/* جزئیات فنی اختیاری */}
        <div className="flex flex-col gap-12x border-t border-border-subtle pt-16x">
          <Button
            onPress={() =>
              setShowTechnicalDetails((prev) => !prev)
            }
            className="w-fit"
          >
            {showTechnicalDetails
              ? "بستن جزئیات فنی"
              : "نمایش جزئیات فنی محاسبه"}
          </Button>

          {showTechnicalDetails && (
            <div className="flex flex-col gap-16x">

              <div className="flex flex-col gap-8x">
                <h6 className="heading-b6">
                  اطلاعات Nesting
                </h6>

                <p className="body-base text-font-neutral">
                  وضعیت پاسخ: {result.nesting.statusCode}
                </p>

                <p className="body-base text-font-neutral">
                  {result.nesting.rule}
                </p>
              </div>

              <div className="flex flex-col gap-8x">
                <h6 className="heading-b6">
                  منابع محاسبه قیمت
                </h6>

                {result.feeTraces.map((trace, index) => (
                  <div
                    key={`${trace.source}-${index}`}
                    className="flex flex-col gap-4x border-b border-border-subtle pb-8x"
                  >
                    <span className="body-base text-font-default">
                      {trace.title}: {trace.value}
                    </span>

                    {trace.note && (
                      <span className="body-base text-font-neutral">
                        {trace.note}
                      </span>
                    )}
                  </div>
                ))}
              </div>

            </div>
          )}
        </div>

      </div>
    </ResponsiveModal>
  );
};

export default PricingResultModal;
