"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { savePaymentReceiptDraft } from "@/modules/dashboard/wallet/paymentReceiptStorage";
import { keepPreviousData } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { AmountSlider } from "st/components/Form/AmountSlider";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import type {
  SmsCreditCheckoutResponse,
  SmsCreditQuoteResponse,
  SmsCreditTariffResponse,
  SmsTariffTier,
  StartSmsCreditBody,
} from "./smsCredit.types";

const SMS_CREDIT_DEFAULT_TOMAN = 1_000_000;
const SMS_CREDIT_SLIDER_STEP = 50_000;
const QUOTE_DEBOUNCE_MS = 500;

const fmt = (n: number) => formatNumber(n, "en");

function formatAmountRange(tier: SmsTariffTier) {
  if (tier.amountToToman == null) {
    return `${fmt(tier.amountFromToman)} به بالا`;
  }
  return `${fmt(tier.amountFromToman)} تا ${fmt(tier.amountToToman)}`;
}

function parseAmount(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return n;
}

function findTierByAmount(tiers: SmsTariffTier[], amount: number) {
  return tiers.find((tier) => {
    if (amount < tier.amountFromToman) return false;
    if (tier.amountToToman == null) return true;
    return amount <= tier.amountToToman;
  });
}

export default function SmsCreditModal({ ref }: { ref: ModalRefType }) {
  const { showToast } = useToast();
  const { canOperate } = usePlanAccess();
  const canWriteSms = canOperate("sms");
  const [amountInput, setAmountInput] = useState(String(SMS_CREDIT_DEFAULT_TOMAN));
  const [amountError, setAmountError] = useState<string | undefined>();
  const [quotedAmount, setQuotedAmount] = useState<number | null>(
    SMS_CREDIT_DEFAULT_TOMAN,
  );

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      setAmountInput(String(SMS_CREDIT_DEFAULT_TOMAN));
      setAmountError(undefined);
      setQuotedAmount(SMS_CREDIT_DEFAULT_TOMAN);
    },
  });

  const { data: tariffResponse } = useApiQuery<SmsCreditTariffResponse>({
    url: GetApi.smsCreditTariff.url,
    queryKey: GetApi.smsCreditTariff.key,
    queryOptions: { enabled: isOpen },
  });
  const tariff = tariffResponse?.data;
  const minAmount = tariff?.minAmountToman;
  const suggestedAmounts = tariff?.suggestedAmountsToman ?? [];
  const tiers = tariff?.tiers ?? [];

  const amountValue = parseAmount(amountInput);

  useEffect(() => {
    if (
      !isOpen ||
      amountValue == null ||
      minAmount == null ||
      amountValue < minAmount
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuotedAmount(null);
      return;
    }

    const timer = setTimeout(() => {
      setQuotedAmount(amountValue);
    }, QUOTE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [amountValue, isOpen, minAmount]);

  const canQuote =
    isOpen &&
    quotedAmount != null &&
    minAmount != null &&
    quotedAmount >= minAmount;

  const { data: quoteResponse } = useApiQuery<SmsCreditQuoteResponse>({
    url: GetApi.smsCreditQuote.url,
    queryKey: [...GetApi.smsCreditQuote.key, quotedAmount],
    params: canQuote ? { amountToman: quotedAmount } : undefined,
    queryOptions: {
      enabled: canQuote,
      placeholderData: keepPreviousData,
    },
  });
  const quote = canQuote ? quoteResponse?.data : undefined;

  const selectedTier =
    amountValue != null ? findTierByAmount(tiers, amountValue) : undefined;

  const lastSuggestedAmount = suggestedAmounts.at(-1);
  const sliderMin = minAmount ?? 0;
  const sliderMax = Math.max(
    lastSuggestedAmount ?? sliderMin,
    amountValue ?? sliderMin,
    sliderMin + SMS_CREDIT_SLIDER_STEP,
  );
  const sliderValue = Math.min(
    Math.max(amountValue ?? sliderMin, sliderMin),
    sliderMax,
  );

  const setAmountFromControl = (value: number) => {
    setAmountInput(String(Math.round(value)));
    setAmountError(undefined);
  };

  const { mutate: startCredit, isPending } = useApiMutation<
    SmsCreditCheckoutResponse,
    StartSmsCreditBody
  >({
    url: SendApi.smsCredit,
    hasSuccessToast: false,
    invalidateQueries: [
      GetApi.smsCreditTariff.key,
      GetApi.smsCreditQuote.key,
      GetApi.smsSummary.key,
      GetApi.wallet.key,
      GetApi.financialTransactions.key,
    ],
    onSuccess: (res) => {
      if (res.data.paid || !res.data.paymentUrl) {
        setIsOpen(false);
        showToast({
          type: "success",
          content: "اعتبار پنل پیامکی با موفقیت افزایش یافت.",
          hasClose: true,
          hasCopy: false,
          duration: 2000,
        });
        return;
      }

      if (res.data.authority) {
        savePaymentReceiptDraft({
          kind: "sms",
          amountToman:
            res.data.gatewayAmountToman > 0
              ? res.data.gatewayAmountToman
              : res.data.amountToman,
          authority: res.data.authority,
        });
      }
      window.location.assign(res.data.paymentUrl);
    },
  });

  const handlePay = () => {
    const amount = parseAmount(amountInput);
    if (minAmount == null) return;
    if (amount == null || amount < minAmount) {
      setAmountError(`حداقل مبلغ شارژ ${fmt(minAmount)} تومان است`);
      return;
    }
    setAmountError(undefined);
    startCredit({ amountToman: amount });
  };

  const creditLabel =
    tariff?.smsCreditParts == null
      ? "— پیامک"
      : `${fmt(tariff.smsCreditParts)} پیامک`;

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
          tiers={tiers}
          selectedAmountFrom={selectedTier?.amountFromToman}
          onSelectTier={(tier) => setAmountFromControl(tier.amountFromToman)}
        />

        <div className="gap-16x flex flex-col">
          <p className="body-base">
            <span className="text-font-neutral">اعتبار فعلی: </span>
            <span className="font-bold text-font-brand">{creditLabel}</span>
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
            {suggestedAmounts.map((quick) => {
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

          {minAmount != null ? (
            <AmountSlider
              aria-label="مبلغ شارژ"
              minValue={sliderMin}
              maxValue={sliderMax}
              step={SMS_CREDIT_SLIDER_STEP}
              value={sliderValue}
              onChange={(value) => {
                const next = Array.isArray(value) ? value[0] : value;
                setAmountFromControl(next);
              }}
              showMinMax
              unit="تومان"
              className="px-0"
            />
          ) : null}

          <div className="bg-surface-brandSubtle rounded-12r p-16x gap-10x flex flex-col">
            <div className="gap-4x flex items-baseline justify-between">
              <span className="body-base">تعداد پیامک دریافتی</span>
              <span className="heading-b5 text-font-brand">
                {quote ? `${fmt(quote.parts)} پیامک` : "—"}
              </span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">هزینه هر پیامک</span>
              <span>
                {quote ? `${fmt(quote.unitPriceToman)} تومان` : "—"}
              </span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">تخفیف نسبت به تعرفه پایه</span>
              <span>{quote ? `${fmt(quote.discountPercent)}%` : "—"}</span>
            </div>
            <div className="gap-4x body-base flex justify-between">
              <span className="text-font-neutral">صرفه‌جویی تقریبی</span>
              <span>{quote ? `${fmt(quote.savingsToman)} تومان` : "—"}</span>
            </div>
          </div>

          <Button
            className="w-full"
            onPress={handlePay}
            isPending={isPending}
            planLocked={!canWriteSms}
            planFeature="sms"
          >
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
  tiers,
  selectedAmountFrom,
  onSelectTier,
}: {
  tiers: SmsTariffTier[];
  selectedAmountFrom?: number;
  onSelectTier: (tier: SmsTariffTier) => void;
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
            {tiers.map((tier) => {
              const selected = tier.amountFromToman === selectedAmountFrom;
              return (
                <tr
                  key={tier.amountFromToman}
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
                  <td className="p-12x body-base">{tier.partsLabel}</td>
                  <td className="p-12x body-base hidden sm:table-cell">
                    {fmt(tier.unitPriceToman)} تومان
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
