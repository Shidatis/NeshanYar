"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useMemo, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { AmountSlider } from "st/components/Form/AmountSlider";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import {
  calcSmsCreditQuote,
  SMS_CREDIT_DEFAULT_TOMAN,
  SMS_CREDIT_MIN_TOMAN,
  SMS_CREDIT_SLIDER_MAX_TOMAN,
  SMS_CREDIT_TIERS,
  SMS_QUICK_AMOUNTS,
  type SmsCreditTier,
} from "./smsCredit.mock";

const fmt = (n: number) => formatNumber(n, "en");

function formatAmountRange(tier: SmsCreditTier) {
  if (tier.maxAmount == null) {
    return `${fmt(tier.minAmount)} به بالا`;
  }
  return `${fmt(tier.minAmount)} تا ${fmt(tier.maxAmount)}`;
}

function formatSmsRange(tier: SmsCreditTier) {
  if (tier.maxSms == null) {
    return `${fmt(tier.minSms)} به بالا`;
  }
  return `${fmt(tier.minSms)} تا ${fmt(tier.maxSms)}`;
}

function parseAmount(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return n;
}

export default function SmsCreditModal({ ref }: { ref: ModalRefType }) {
  const { showToast } = useToast();
  const [amountInput, setAmountInput] = useState(String(SMS_CREDIT_DEFAULT_TOMAN));
  const [amountError, setAmountError] = useState<string | undefined>();

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      setAmountInput(String(SMS_CREDIT_DEFAULT_TOMAN));
      setAmountError(undefined);
    },
  });

  const amountValue = parseAmount(amountInput);
  const quote = useMemo(
    () => calcSmsCreditQuote(amountValue ?? 0),
    [amountValue],
  );
  const sliderValue = Math.min(
    Math.max(amountValue ?? SMS_CREDIT_MIN_TOMAN, SMS_CREDIT_MIN_TOMAN),
    SMS_CREDIT_SLIDER_MAX_TOMAN,
  );

  const setAmountFromControl = (value: number) => {
    setAmountInput(String(Math.round(value)));
    setAmountError(undefined);
  };

  const handlePay = () => {
    const amount = parseAmount(amountInput);
    if (amount == null || amount < SMS_CREDIT_MIN_TOMAN) {
      setAmountError(
        `حداقل مبلغ شارژ ${fmt(SMS_CREDIT_MIN_TOMAN)} تومان است`,
      );
      return;
    }
    setAmountError(undefined);
    showToast({
      type: "info",
      content: "پرداخت اعتبار پیامکی به‌زودی فعال می‌شود.",
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-full max-w-[1100px]"
      modalName="sms-panel-credit"
    >
      <ModalHeader
        title="افزایش اعتبار پنل پیامکی"
        description="مبلغ دلخواه را وارد کنید؛ بهترین تعرفه به‌صورت خودکار اعمال می‌شود."
        onOpenChange={setIsOpen}
      />

      <div className="gap-16x grid grid-cols-1 lg:grid-cols-2">
        <SmsCreditTiersTable
          selectedTierId={quote.tier.id}
          onSelectTier={(tier) => setAmountFromControl(tier.minAmount)}
        />

        <div className="gap-16x flex flex-col">
          <p className="body-base">
            <span className="text-font-neutral">اعتبار فعلی: </span>
            <span className="font-bold text-font-brand">— پیامک</span>
          </p>

          <TextInput
            label="مبلغ شارژ دلخواه"
            value={amountInput}
            onChange={(value) => {
              setAmountInput(value ?? "");
              setAmountError(undefined);
            }}
            number
            hasSeparator
            state={amountError ? "error" : undefined}
            errorMessage={amountError}
            Left={
              <span className="body-base text-font-neutral shrink-0">تومان</span>
            }
          />

          <div className="gap-8x flex flex-wrap">
            {SMS_QUICK_AMOUNTS.map((quick) => {
              const selected = amountValue === quick;
              return (
                <Button
                  key={quick}
                  variant={selected ? "default" : "outlined"}
                  color="primary"
                  className="min-w-24"
                  onPress={() => setAmountFromControl(quick)}
                >
                  {fmt(quick)}
                </Button>
              );
            })}
          </div>

          <AmountSlider
            aria-label="مبلغ شارژ"
            minValue={SMS_CREDIT_MIN_TOMAN}
            maxValue={SMS_CREDIT_SLIDER_MAX_TOMAN}
            step={50_000}
            value={sliderValue}
            onChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              setAmountFromControl(next);
            }}
            showMinMax
            unit="تومان"
            className="px-0"
          />

          <div className="bg-surface-brandSubtle rounded-12r p-16x gap-10x flex flex-col">
            <div className="gap-4x flex items-baseline justify-between">
              <span className="body-base">تعداد پیامک دریافتی</span>
              <span className="heading-b5 text-font-brand">
                {fmt(quote.smsCount)} پیامک
              </span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">هزینه هر پیامک</span>
              <span>{fmt(quote.costPerSms)} تومان</span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">تخفیف نسبت به تعرفه پایه</span>
              <span>{fmt(quote.discountPercent)}%</span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">صرفه‌جویی تقریبی</span>
              <span>{fmt(quote.savingsToman)} تومان</span>
            </div>
          </div>

          <Button className="w-full" onPress={handlePay}>
            ادامه و پرداخت
          </Button>
        </div>
      </div>

      <div className="pt-12x border-border-subtle flex border-t border-dashed">
        <Button color="ghost" onPress={() => setIsOpen(false)}>
          بستن
        </Button>
      </div>
    </ResponsiveModal>
  );
}

function SmsCreditTiersTable({
  selectedTierId,
  onSelectTier,
}: {
  selectedTierId: string;
  onSelectTier: (tier: SmsCreditTier) => void;
}) {
  return (
    <div className="border-border-subtle overflow-hidden rounded-12r border">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[28rem] border-collapse text-start">
          <thead>
            <tr className="bg-surface-subtle caption-md text-font-neutral">
              <th className="p-12x font-medium">مبلغ شارژ (تومان)</th>
              <th className="p-12x font-medium">تعداد تقریبی</th>
              <th className="p-12x hidden font-medium sm:table-cell">
                هزینه هر پیامک
              </th>
              <th className="p-12x hidden font-medium sm:table-cell">تخفیف</th>
            </tr>
          </thead>
          <tbody>
            {SMS_CREDIT_TIERS.map((tier) => {
              const selected = tier.id === selectedTierId;
              return (
                <tr
                  key={tier.id}
                  className={cn(
                    "border-border-subtle cursor-pointer border-t transition-colors",
                    selected
                      ? "bg-surface-brandSubtle"
                      : "hover:bg-surface-subtle",
                  )}
                  onClick={() => onSelectTier(tier)}
                >
                  <td className="p-12x body-base relative">
                    {selected ? (
                      <Badge
                        color="accent"
                        variant="filled"
                        size="sm"
                        className="absolute start-12x top-0 -translate-y-1/2"
                      >
                        انتخاب شده
                      </Badge>
                    ) : null}
                    <span className={cn(selected && "pt-8x block")}>
                      {formatAmountRange(tier)}
                    </span>
                  </td>
                  <td className="p-12x body-base">{formatSmsRange(tier)}</td>
                  <td className="p-12x body-base hidden sm:table-cell">
                    {fmt(tier.costPerSms)} تومان
                  </td>
                  <td className="p-12x body-base hidden sm:table-cell">
                    {fmt(tier.discountPercent)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
