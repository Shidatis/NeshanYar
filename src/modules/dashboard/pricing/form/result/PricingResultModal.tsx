"use client";

import { useState, type ReactNode } from "react";

import ResponsiveModal from "st/components/Modal/ResponsiveModal";
import Button from "st/components/Button";
import { IconClose } from "icons";

import type { PricingModuleKey } from "./PricingResult.types";
import type { PricingResultView } from "./toPricingResultView";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  result: PricingResultView | null;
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

const formatNumber = (value: number | null | undefined): string =>
  value == null
    ? "—"
    : new Intl.NumberFormat("fa-IR", {
        maximumFractionDigits: 6,
      }).format(value);

const formatTechnicalValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") {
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

const DetailRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-16x border-border-subtle pb-8x flex items-start justify-between border-b last:border-b-0 last:pb-0">
    <span className="body-base text-font-neutral">{label}</span>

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
  <div className="gap-12x flex flex-col">
    <h6 className="heading-b6 text-font-default">{title}</h6>

    <div className="gap-12x rounded-12r border-border-subtle p-16x flex flex-col border">
      {children}
    </div>
  </div>
);

const PricingResultModal = ({ isOpen, onClose, result }: Props) => {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  if (!result) return null;

  const moduleEntries = Object.entries(result.modules).filter(
    (entry): entry is [PricingModuleKey, number] =>
      typeof entry[1] === "number",
  );

  const nesting = result.nesting;
  const areas = nesting?.areas;
  const areaEntries = areas
    ? Object.entries(areas).filter(([key]) => key !== "pvcPartialPerimeter")
    : [];
  const requestEntries = nesting ? Object.entries(nesting.requestBody) : [];
  const inputSections = result.calculationInputSections ?? [];
  const hasSmdCounts =
    result.frontSmdCount !== undefined || result.backSmdCount !== undefined;
  const hasFeeTraces = Array.isArray(result.feeTraces);
  const hasTechnical =
    Boolean(nesting) ||
    hasFeeTraces ||
    hasSmdCounts ||
    inputSections.length > 0;

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <div
        dir="rtl"
        className="gap-16x p-16x flex max-h-[85vh] flex-col overflow-y-auto"
      >
        {/* عنوان مودال */}
        <div className="gap-16x flex items-center justify-between">
          <h6 className="heading-b6 text-font-default">نتیجه محاسبه قیمت</h6>

          <Button
            color="ghost"
            iconOnly
            icon={<IconClose width={20} height={20} />}
            onPress={onClose}
            className="shrink-0"
          />
        </div>

        {/* اطلاعات تابلو */}
        <div className="gap-16x grid grid-cols-2">
          <div className="gap-4x border-border-subtle pb-8x flex flex-col border-b">
            <span className="body-base text-font-neutral">نوع تابلو</span>

            <span className="body-base text-font-default">
              {result.categoryDisplayName}
            </span>
          </div>

          <div className="gap-4x border-border-subtle pb-8x flex flex-col border-b">
            <span className="body-base text-font-neutral">مدل اجرا</span>

            <span className="body-base text-font-default">
              {result.layerModeDisplayName}
            </span>
          </div>
        </div>

        {result.id ? <DetailRow label="شناسه نتیجه" value={result.id} /> : null}

        {/* مبلغ نهایی */}
        <div className="gap-8x rounded-12r bg-surface-subtle p-24x flex flex-col items-center">
          <span className="body-base text-font-neutral">
            مبلغ کل محاسبه‌شده
          </span>

          <span className="heading-b4 text-font-default">
            {formatPrice(result.grandTotal)}
          </span>
        </div>

        {/* ریز هزینه ماژول‌ها */}
        <div className="gap-12x flex flex-col">
          <h6 className="heading-b6 text-font-default">ریز هزینه‌ها</h6>

          {moduleEntries.map(([key, value]) => (
            <DetailRow
              key={key}
              label={moduleLabels[key] ?? key}
              value={formatPrice(value)}
            />
          ))}
        </div>

        {/* جمع کل */}
        <div className="gap-16x border-border-subtle pt-16x flex items-center justify-between border-t">
          <span className="heading-b6 text-font-default">جمع کل</span>

          <span className="heading-b5 text-font-default">
            {formatPrice(result.grandTotal)}
          </span>
        </div>

        {hasTechnical ? (
          <div className="gap-16x border-border-subtle pt-16x flex flex-col border-t">
            <Button
              onPress={() => setShowTechnicalDetails((prev) => !prev)}
              className="w-fit"
            >
              {showTechnicalDetails
                ? "بستن جزئیات فنی"
                : "نمایش جزئیات فنی محاسبه"}
            </Button>

            {showTechnicalDetails && (
              <div className="gap-24x flex flex-col">
                {inputSections.map((section) => (
                  <TechnicalSection key={section.title} title={section.title}>
                    {section.rows.map((row) => (
                      <DetailRow
                        key={`${section.title}-${row.label}`}
                        label={row.label}
                        value={
                          row.label === "آدرس فایل" ? (
                            <span dir="ltr">{row.value}</span>
                          ) : (
                            row.value
                          )
                        }
                      />
                    ))}
                  </TechnicalSection>
                ))}

                {hasSmdCounts ? (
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
                ) : null}

                {nesting ? (
                  <>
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
                      {(areas?.pvcPartialPerimeter ?? []).length === 0 ? (
                        <p className="body-base text-font-neutral">
                          اطلاعاتی ثبت نشده است.
                        </p>
                      ) : (
                        (areas?.pvcPartialPerimeter ?? []).map(
                          (item, index) => (
                            <div
                              key={`${item.id}-${index}`}
                              className="gap-8x border-border-subtle pb-12x flex flex-col border-b last:border-b-0 last:pb-0"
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
                          ),
                        )
                      )}
                    </TechnicalSection>

                    {/* هشدار PVC */}
                    <TechnicalSection title="هشدار بازه PVC">
                      <pre
                        dir="ltr"
                        className="text-font-default text-xs break-all whitespace-pre-wrap"
                      >
                        {formatTechnicalValue(nesting.pvcRangeWarning)}
                      </pre>
                    </TechnicalSection>
                  </>
                ) : null}

                {Array.isArray(result.feeTraces) ? (
                  <TechnicalSection title="منابع محاسبه قیمت">
                    {result.feeTraces.length === 0 ? (
                      <p className="body-base text-font-neutral">
                        اطلاعاتی ثبت نشده است.
                      </p>
                    ) : (
                      result.feeTraces.map((trace, index) => (
                        <div
                          key={`${trace.source}-${index}`}
                          className="gap-8x border-border-subtle pb-12x flex flex-col border-b last:border-b-0 last:pb-0"
                        >
                          <DetailRow label="عنوان" value={trace.title} />

                          <DetailRow label="منبع" value={trace.source} />

                          <DetailRow
                            label="مقدار"
                            value={formatTechnicalValue(trace.value)}
                          />

                          <div className="gap-4x flex flex-col">
                            <span className="body-base text-font-neutral">
                              توضیحات
                            </span>

                            <pre
                              dir="auto"
                              className="text-font-default text-xs break-all whitespace-pre-wrap"
                            >
                              {formatTechnicalValue(trace.note)}
                            </pre>
                          </div>
                        </div>
                      ))
                    )}
                  </TechnicalSection>
                ) : null}

                {nesting ? (
                  <TechnicalSection title="پارامترهای درخواست Nesting">
                    {requestEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="gap-4x border-border-subtle pb-8x flex flex-col border-b last:border-b-0 last:pb-0"
                      >
                        <span className="body-base text-font-neutral">
                          {requestLabels[key] ?? key}
                        </span>

                        <pre
                          dir="ltr"
                          className="rounded-8r bg-surface-subtle p-8x text-font-default text-xs break-all whitespace-pre-wrap"
                        >
                          {formatTechnicalValue(value)}
                        </pre>
                      </div>
                    ))}
                  </TechnicalSection>
                ) : null}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </ResponsiveModal>
  );
};

export default PricingResultModal;
