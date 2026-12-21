"use client";

import Button from "st/components/Button";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

// داده ثابت تا API آماده شود
const REMAINING_INVOICES = "10";
const TOTAL_INVOICES = "100";

export default function AccountingInvoiceCreditCard({
  onBuy,
}: {
  onBuy: () => void;
}) {
  const canWrite = useAccountingWrite();
  return (
    <div className="border-border-brand p-16x gap-12x flex flex-col justify-between rounded-12r border bg-surface-defaultWhite">
      <p className="body-base font-bold">
        از این بخش می‌توانید نسبت به خرید اعتبار ثبت فاکتور اقدام کنید.
      </p>
      <div className="gap-8x flex items-end justify-between">
        <div className="gap-2x flex flex-col">
          <span className="caption-md text-font-neutral">
            فاکتورهای باقی‌مانده
          </span>
          <span className="body-base text-font-brand">
            {REMAINING_INVOICES} فاکتور از {TOTAL_INVOICES}
          </span>
        </div>
        <Button onPress={onBuy} planLocked={!canWrite} planFeature="accounting">
          خرید اعتبار
        </Button>
      </div>
    </div>
  );
}
