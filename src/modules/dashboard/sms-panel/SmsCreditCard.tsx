"use client";

import Button from "st/components/Button";

export default function SmsCreditCard({
  onBuy,
  isDisabled = false,
  planLocked,
  planFeature,
}: {
  onBuy: () => void;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
}) {
  return (
    <div className="border-border-brand p-16x gap-12x flex flex-col justify-between rounded-12r border bg-surface-defaultWhite">
      <p className="body-base font-bold">
        از این بخش می‌توانید نسبت به خرید بسته‌های پیامکی اقدام کنید.
      </p>
      <div className="gap-8x flex items-end justify-between">
        <div className="gap-2x flex flex-col">
          <span className="caption-md text-font-neutral">اعتبار فعلی</span>
          <span className="body-base text-font-brand">— پیامک</span>
        </div>
        <Button
          onPress={onBuy}
          isDisabled={isDisabled}
          planLocked={planLocked}
          planFeature={planFeature}
        >
          خرید اعتبار
        </Button>
      </div>
    </div>
  );
}
