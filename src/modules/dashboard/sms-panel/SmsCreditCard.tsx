"use client";

import Button from "st/components/Button";

// داده ثابت تا API آماده شود
const CURRENT_CREDIT_TOMAN = "12,000,000";

export default function SmsCreditCard({ onBuy }: { onBuy: () => void }) {
  return (
    <div className="border-border-brand p-16x gap-12x flex flex-col justify-between rounded-12r border bg-surface-defaultWhite">
      <p className="body-base font-bold">
        از این بخش می‌توانید نسبت به خرید بسته‌های پیامکی اقدام کنید.
      </p>
      <div className="gap-8x flex items-end justify-between">
        <div className="gap-2x flex flex-col">
          <span className="caption-md text-font-neutral">موجودی فعلی</span>
          <span className="body-base text-font-brand">
            {CURRENT_CREDIT_TOMAN} تومان
          </span>
        </div>
        <Button onPress={onBuy}>خرید اعتبار</Button>
      </div>
    </div>
  );
}
