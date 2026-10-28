
"use client";

import { useState, type ReactNode } from "react";

import ResponsiveModal from "st/components/Modal/ResponsiveModal";
import Button from "st/components/Button";
import { IconClose } from "icons";

import type {
  PricingModuleKey,
  PricingResult,
} from "./PricingResult.types";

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

const areaLabels: Record<string, string> = {
  plexiNestingArea: "مساحت Nesting پلکسی",
  plexiNestingResidual: "مساحت باقیمانده پلکسی",
  secondLayerNestingArea: "مساحت Nesting لایه دوم",
  secondLayerRealArea: "مساحت واقعی لایه دوم",
  secondLayerResidual: "مساحت باقیمانده لایه دوم",
  pvcNestingArea: "مساحت Nesting PVC",
  pvcBacklightArea: "مساحت نورپردازی PVC",
  pvcRealArea: "مساحت واقعی PVC",
  pvcResidualArea: "مساحت باقیمانده PVC",
  pvcPerimeter: "محیط PVC",
  dooghiConsumedArea: "مساحت دوغی مصرف‌شده",
  woodConsumedArea: "مساحت چوب مصرف‌شده",
  woodWaste: "پرت چوب",
};

const requestLabels: Record<string, string> = {
  fileAddress: "آدرس فایل",
  sheetLength: "طول ورق اول",
  sheetWidth: "عرض ورق اول",
  firstLayerKhash: "خش لایه اول",
  firstLayerStroke: "حاشیه لایه اول",
  pvcLength: "طول PVC",
  pvcWidth: "عرض PVC",
  pvcKhash: "خش PVC",
  pvcStroke: "حاشیه PVC",
  secondSheetLength: "طول ورق دوم",
  secondSheetWidth: "عرض ورق دوم",
  secondLayerKhash: "خش لایه دوم",
  secondLayerStroke: "حاشیه لایه دوم",
  secondLayerState: "وضعیت لایه دوم",
  margin: "حاشیه",
  shapeWidthParam: "پارامتر عرض شکل",
  strokeData: "داده‌های حاشیه",
  pvcAreaCategory: "دسته‌بندی مساحت PVC",
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (
  value: number | null | undefined
): string =>
  value == null
    ? "—"
    : new Intl.NumberFormat("fa-IR", {
        maximumFractionDigits: 6,
      }).format(value);

const formatTechnicalValue = (value: unknown): string => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  if (typeof value === "number") {
    return formatNumber(value);
  }

  if (typeof value === "object") {
    if (Object.keys(value).length === 0) {
      return "—";
    }

    return JSON.stringify(value, null, 2) ?? "—";
  }

  return String(value);
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div className="flex items-start justify-between gap-16x border-b border-border-subtle pb-8x last:border-b-0 last:pb-0">
    <span className="body-base text-font-neutral">
      {label}
    </span>

    <span className="body-base text-font-default text-left break-all">
      {value}
    </span>
  </div>
);

const TechnicalSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-12x">
    <h6 className="heading-b6 text-font-default">
      {title}
    </h6>

    <div className="flex flex-col gap-12x rounded-12r border border-border-subtle p-16x">
      {children}
    </div>
  </div>
);

const PricingResultModal = ({
  isOpen,
  onClose,
  result,
}: Props) => {
  const [showTechnicalDetails, setShowTechnicalDetails] =
    useState(false);

  if (!result) return null;

  const moduleEntries = Object.entries(
    result.modules
  ) as [PricingModuleKey, number][];

  const nesting = result.nesting;
  const areas = nesting.areas;

  const areaEntries = Object.entries(areas).filter(
    ([key]) => key !== "pvcPartialPerimeter"
  );

  const requestEntries = Object.entries(
    nesting.requestBody
  );

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <div
        dir="rtl"
        className="flex max-h-[85vh] flex-col gap-16x overflow-y-auto p-16x"
      >
        {/* عنوان مودال */}
        <div className="flex items-center justify-between gap-16x">
          <h6 className="heading-b6 text-font-default">
            نتیجه محاسبه قیمت
          </h6>

          <Button
            color="ghost"
            iconOnly
            icon={<IconClose width={20} height={20} />}
            onPress={onClose}
            className="shrink-0"
          />
        </div>

        {/* اطلاعات تابلو */}
        <div className="grid grid-cols-2 gap-16x">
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

        {/* شناسه نتیجه */}
        <DetailRow
          label="شناسه نتیجه"
          value={result.id}
        />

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
            <DetailRow
              key={key}
              label={moduleLabels[key] ?? key}
              value={formatPrice(value)}
            />
          ))}
        </div>

        {/* جمع کل */}
        <div className="flex items-center justify-between gap-16x border-t border-border-subtle pt-16x">
          <span className="heading-b6 text-font-default">
            جمع کل
          </span>

          <span className="heading-b5 text-font-default">
            {formatPrice(result.grandTotal)}
          </span>
        </div>

        {/* جزئیات فنی */}
        <div className="flex flex-col gap-16x border-t border-border-subtle pt-16x">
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
            <div className="flex flex-col gap-24x">
              {/* اطلاعات SMD */}
              <TechnicalSection title="اطلاعات SMD">
                <DetailRow
                  label="تعداد SMD جلو"
                  value={formatNumber(result.frontSmdCount)}
                />

                <DetailRow
                  label="تعداد SMD پشت"
                  value={formatNumber(result.backSmdCount)}
                />
              </TechnicalSection>

              {/* وضعیت Nesting */}
              <TechnicalSection title="اطلاعات Nesting">
                <DetailRow
                  label="کد وضعیت پاسخ"
                  value={formatNumber(nesting.statusCode)}
                />

                <DetailRow
                  label="قانون محاسبه"
                  value={formatTechnicalValue(nesting.rule)}
                />

                <DetailRow
                  label="آدرس سرویس"
                  value={
                    <span dir="ltr">
                      {formatTechnicalValue(nesting.url)}
                    </span>
                  }
                />
              </TechnicalSection>

              {/* مساحت‌ها و محیط‌ها */}
              <TechnicalSection title="مساحت‌ها و محیط‌های محاسبه‌شده">
                {areaEntries.map(([key, value]) => (
                  <DetailRow
                    key={key}
                    label={areaLabels[key] ?? key}
                    value={formatTechnicalValue(value)}
                  />
                ))}
              </TechnicalSection>

              {/* محیط‌های جزئی PVC */}
              <TechnicalSection title="محیط‌های جزئی PVC">
                {(areas.pvcPartialPerimeter ?? []).length ===
                0 ? (
                  <p className="body-base text-font-neutral">
                    اطلاعاتی ثبت نشده است.
                  </p>
                ) : (
                  (areas.pvcPartialPerimeter ?? []).map(
                    (item, index) => (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex flex-col gap-8x border-b border-border-subtle pb-12x last:border-b-0 last:pb-0"
                      >
                        <span className="body-base text-font-default">
                          بازه {formatNumber(item.id)}
                        </span>

                        <DetailRow
                          label="حداقل"
                          value={formatNumber(item.min)}
                        />

                        <DetailRow
                          label="حداکثر"
                          value={formatNumber(item.max)}
                        />

                        <DetailRow
                          label="محیط"
                          value={formatNumber(item.perimeter)}
                        />
                      </div>
                    )
                  )
                )}
              </TechnicalSection>

              {/* هشدار PVC */}
              <TechnicalSection title="هشدار بازه PVC">
                <pre
                  dir="ltr"
                  className="whitespace-pre-wrap break-all text-xs text-font-default"
                >
                  {formatTechnicalValue(
                    nesting.pvcRangeWarning
                  )}
                </pre>
              </TechnicalSection>

              {/* منابع محاسبه */}
              <TechnicalSection title="منابع محاسبه قیمت">
                {result.feeTraces.length === 0 ? (
                  <p className="body-base text-font-neutral">
                    اطلاعاتی ثبت نشده است.
                  </p>
                ) : (
                  result.feeTraces.map((trace, index) => (
                    <div
                      key={`${trace.source}-${index}`}
                      className="flex flex-col gap-8x border-b border-border-subtle pb-12x last:border-b-0 last:pb-0"
                    >
                      <DetailRow
                        label="عنوان"
                        value={trace.title}
                      />

                      <DetailRow
                        label="منبع"
                        value={trace.source}
                      />

                      <DetailRow
                        label="مقدار"
                        value={formatTechnicalValue(
                          trace.value
                        )}
                      />

                      <div className="flex flex-col gap-4x">
                        <span className="body-base text-font-neutral">
                          توضیحات
                        </span>

                        <pre
                          dir="auto"
                          className="whitespace-pre-wrap break-all text-xs text-font-default"
                        >
                          {formatTechnicalValue(
                            trace.note
                          )}
                        </pre>
                      </div>
                    </div>
                  ))
                )}
              </TechnicalSection>

              {/* داده‌های ورودی Nesting */}
              <TechnicalSection title="پارامترهای درخواست Nesting">
                {requestEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="flex flex-col gap-4x border-b border-border-subtle pb-8x last:border-b-0 last:pb-0"
                  >
                    <span className="body-base text-font-neutral">
                      {requestLabels[key] ?? key}
                    </span>

                    <pre
                      dir="ltr"
                      className="whitespace-pre-wrap break-all rounded-8r bg-surface-subtle p-8x text-xs text-font-default"
                    >
                      {formatTechnicalValue(value)}
                    </pre>
                  </div>
                ))}
              </TechnicalSection>
            </div>
          )}
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default PricingResultModal;
