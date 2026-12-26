"use client";

import { type ReactNode } from "react";
import { formatNumber } from "st/utils/parser";
import ResponsiveModal from "st/components/Modal/ResponsiveModal";
import Button from "st/components/Button";
import { IconClose } from "icons";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";

import type { MetalsBreakdown, PricingModuleKey } from "./PricingResult.types";
import type { PricingResultView } from "./toPricingResultView";

type PriceCalculationDetailsResponse = {
  data?: {
    grandTotal?: number;
    nesting?: {
      areas?: {
        pvcPerimeter?: number;
      };
    };
  };
};

const finiteNumber = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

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
  power: "پاور",
  vacuumWage: "دستمزد وکیوم",
  cutSpecific: "هزینه اختصاصی برش",
};

const metalPlasticLabel = (categoryDisplayName: string) => {
  const isIron =
    categoryDisplayName.includes("آهن") || /Iron/i.test(categoryDisplayName);
  return isIron ? "آهن پلاست" : "استیل پلاست";
};

const metalsBreakdownLabel = (
  key: keyof MetalsBreakdown,
  categoryDisplayName: string,
) => {
  switch (key) {
    case "baseCost":
      return "پایه";
    case "doughyCost":
      return "دوغی";
    case "assemblyCost":
      return "مونتاژ";
    case "metalPlasticCost":
      return metalPlasticLabel(categoryDisplayName);
    case "doubleEdgeRingCost":
      return "رینگی دو لبه";
  }
};

const formatMoney = (value: number) =>
  `${formatNumber(Math.round(value))} تومان`;

const formatCost = (value: number) => (value !== 0 ? formatMoney(value) : "-");

const DetailRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-16x border-border-subtle py-8x flex items-start justify-between border-b last:border-b-0 last:pb-0">
    <span className="heading-6 text-font-neutral">{label}</span>

    <span className="body-base text-font-brand text-left break-all">
      {value}
    </span>
  </div>
);

const PricingResultModal = ({ isOpen, onClose, result }: Props) => {
  const calculationId = result?.id ?? "";
  const { data: calculationDetails } =
    useApiQuery<PriceCalculationDetailsResponse>({
      url: calculationId
        ? GetApi.priceCalculationDetails.url(calculationId)
        : "",
      queryKey: calculationId
        ? GetApi.priceCalculationDetails.key(calculationId)
        : ["/price-quote/calculations", null],
      queryOptions: { enabled: isOpen && Boolean(calculationId) },
    });

  if (!result) return null;

  // priceCalculationId آیتم بعد از ویرایش ممکن است کهنه بماند؛ متراژ فقط از
  // snapshot همین نتیجه، یا از محاسبه‌ای که جمعش با snapshot یکی است.
  const snapshotPerimeter = finiteNumber(result.nesting?.areas?.pvcPerimeter);
  const fetchedCalculation = calculationDetails?.data;
  const fetchedMatchesResult =
    finiteNumber(fetchedCalculation?.grandTotal) === result.grandTotal;
  const pvcPerimeter =
    snapshotPerimeter ??
    (fetchedMatchesResult
      ? finiteNumber(fetchedCalculation?.nesting?.areas?.pvcPerimeter)
      : undefined);
  const hasPvcPerimeter = pvcPerimeter != null;

  const moduleEntries = Object.entries(result.modules).filter(
    (entry): entry is [PricingModuleKey, number] =>
      typeof entry[1] === "number" && entry[1] !== 0,
  );
  const metalsBreakdown = result.metalsBreakdown;
  const metalsBreakdownEntries = metalsBreakdown
    ? (
        Object.entries(metalsBreakdown) as [keyof MetalsBreakdown, number][]
      ).filter(([, value]) => typeof value === "number" && value !== 0)
    : [];

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      modalClassName="max-w-2xl p-32x "
    >
      <div dir="rtl" className="gap-24x flex flex-col">
        {/* عنوان مودال */}
        <div className="gap-16x flex items-center justify-between">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-6 text-font-default">مبلغ کل محاسبه شده</h6>
            <p className="body-Bbase text-font-brand">
              {formatMoney(result.grandTotal)}
            </p>
          </div>
          <Button
            color="ghost"
            iconOnly
            icon={<IconClose width={20} height={20} />}
            onPress={onClose}
            className="shrink-0"
            shape="rounded"
          />
        </div>
        {/* ریز هزینه ماژول‌ها */}
        <div className="gap-24x flex flex-col">
          {hasPvcPerimeter ? (
            <DetailRow
              label="متراژ کل کار"
              value={`${formatNumber(pvcPerimeter)} متر`}
            />
          ) : null}
          <div className="gap-16x flex flex-col">
            <h6 className="heading-b6 text-font-default">ریز هزینه‌ها</h6>

            {moduleEntries.map(([key, value]) => (
              <div key={key} className="flex flex-col">
                <DetailRow
                  label={moduleLabels[key] ?? key}
                  value={formatCost(value)}
                />
                {key === "metals" && metalsBreakdownEntries.length > 0 ? (
                  <div className="ps-16x flex flex-col">
                    {metalsBreakdownEntries.map(([breakdownKey, amount]) => (
                      <DetailRow
                        key={breakdownKey}
                        label={metalsBreakdownLabel(
                          breakdownKey,
                          result.categoryDisplayName,
                        )}
                        value={formatCost(amount)}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="border-border-subtle pt-12x w-full border-t border-dashed">
            <Button
              variant="default"
              color="ghost"
              onPress={onClose}
              className="w-full"
            >
              بستن
            </Button>
          </div>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default PricingResultModal;
