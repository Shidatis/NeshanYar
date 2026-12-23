"use client";

import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";

export default function SmsCreditCard({
  onBuy,
  smsCreditParts,
  isDisabled = false,
  planLocked,
  planFeature,
}: {
  onBuy: () => void;
  smsCreditParts?: number | null;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
}) {
  const creditLabel =
    smsCreditParts == null
      ? "— پیامک"
      : `${formatNumber(smsCreditParts, "en")} پیامک`;

  return (
    <div className="border-border-brand p-16x gap-12x flex flex-col justify-between rounded-12r border bg-surface-defaultWhite">
      <p className="body-base font-bold">
        از این بخش می‌توانید نسبت به خرید بسته‌های پیامکی اقدام کنید.
      </p>
      <div className="gap-8x flex flex-wrap items-end justify-between">
        <div className="gap-2x flex min-w-0 flex-col">
          <span className="caption-md text-font-neutral">اعتبار فعلی</span>
          <span className="body-base text-font-brand whitespace-nowrap">
            {creditLabel}
          </span>
        </div>
        <Button
          onPress={onBuy}
          isDisabled={isDisabled}
          planLocked={planLocked}
          planFeature={planFeature}
          className="shrink-0"
        >
          خرید اعتبار
        </Button>
      </div>
    </div>
  );
}
