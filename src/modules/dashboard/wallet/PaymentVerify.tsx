"use client";

import { useQueryClient } from "@tanstack/react-query";
import { IconCheck, IconDangerTriangle } from "icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { p2e } from "st/utils/parser";
import { cn, noOp, toJalali } from "st/utils/utils";
import {
  clearPaymentReceiptDraft,
  readPaymentReceiptDraft,
  type PaymentReceiptDraft,
} from "./paymentReceiptStorage";
import type { PaymentVerifyBody, PaymentVerifyKind } from "./wallet.types";
import { formatTomanAmount, WALLET_PLACEHOLDER } from "./walletDisplay";

type VerifyCopy = {
  successDescription: string;
  failDescription: string;
  purpose: string;
  successInfo: string;
};

const VERIFY_BY_KIND: Record<
  PaymentVerifyKind,
  {
    url: string;
    invalidateKeys: readonly (readonly unknown[])[];
    copy: VerifyCopy;
  }
> = {
  subscription: {
    url: SendApi.subscriptionPaymentVerify,
    invalidateKeys: [GetApi.currentSubscription.key],
    copy: {
      successDescription: "اشتراک شما با موفقیت فعال شد.",
      failDescription: "پرداخت شما تایید نشد و اشتراک فعال نشد.",
      purpose: "خرید اشتراک",
      successInfo:
        "رسید این پرداخت در بخش تراکنش‌های مالی قابل مشاهده است.",
    },
  },
  sms: {
    url: SendApi.walletSmsCreditVerify,
    invalidateKeys: [
      GetApi.wallet.key,
      GetApi.smsSummary.key,
      GetApi.smsCreditTariff.key,
      GetApi.financialTransactions.key,
    ],
    copy: {
      successDescription: "اعتبار پنل پیامکی با موفقیت افزایش یافت.",
      failDescription:
        "پرداخت شما تایید نشد و اعتبار پنل پیامکی تغییر نکرد.",
      purpose: "افزایش اعتبار پنل پیامکی",
      successInfo:
        "رسید این پرداخت در بخش تراکنش‌های مالی قابل مشاهده است.",
    },
  },
  topup: {
    url: SendApi.walletTopupVerify,
    invalidateKeys: [GetApi.wallet.key, GetApi.financialTransactions.key],
    copy: {
      successDescription: "مبلغ پرداختی به موجودی کیف پول شما اضافه شد.",
      failDescription:
        "پرداخت شما تایید نشد و موجودی کیف‌پول تغییر نکرد.",
      purpose: "افزایش موجودی کیف پول",
      successInfo:
        "رسید این پرداخت در بخش تراکنش‌های مالی قابل مشاهده است.",
    },
  },
};

const FAIL_INFO =
  "اگر مبلغی از حساب شما کسر شده، ابتدا وضعیت تراکنش را بررسی کنید. در صورت بازنگشتن وجه، با بانک یا پشتیبانی تماس بگیرید.";

const isPaymentVerifyKind = (value: string | null): value is PaymentVerifyKind =>
  value === "subscription" || value === "sms" || value === "topup";

function formatPaymentDateTime(iso: string | null | undefined): string {
  if (!iso) return WALLET_PLACEHOLDER;
  const raw = String(toJalali(iso, true, false, true));
  if (!raw || raw === iso) return WALLET_PLACEHOLDER;
  return p2e(raw).replace(" - ", "، ");
}

type DetailRow = {
  label: string;
  value: string;
  valueClassName?: string;
};

const DetailRows = ({ rows }: { rows: DetailRow[] }) => (
  <div className="flex w-full flex-col">
    {rows.map((row, index) => (
      <div
        key={row.label}
        className={cn(
          "py-12x flex items-start justify-between gap-16x",
          index > 0 && "border-border-subtle border-t",
        )}
      >
        <span className="body-base text-font-neutral shrink-0">{row.label}</span>
        <span
          className={cn(
            "body-base text-font-default text-end",
            row.valueClassName,
          )}
        >
          {row.value}
        </span>
      </div>
    ))}
  </div>
);

const PaymentVerify = () => {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const didRequest = useRef(false);
  const [receipt, setReceipt] = useState<PaymentReceiptDraft | null>(null);
  const [fallbackNow] = useState(() => new Date().toISOString());

  const kindParam = searchParams.get("kind");
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  const kind = isPaymentVerifyKind(kindParam) ? kindParam : null;
  const config = kind ? VERIFY_BY_KIND[kind] : null;
  const isNok = (status ?? "").toUpperCase() === "NOK";

  const { mutate, isSuccess, isError, isPending } = useApiMutation<
    unknown,
    PaymentVerifyBody
  >({
    url: config?.url ?? SendApi.subscriptionPaymentVerify,
    hasSuccessToast: false,
    hasErrorToast: false,
    onSuccess: () => {
      for (const key of config?.invalidateKeys ?? []) {
        queryClient.invalidateQueries({ queryKey: key });
      }
    },
  });

  useEffect(() => {
    const draft = readPaymentReceiptDraft(authority);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReceipt(draft);
  }, [authority]);

  useEffect(() => {
    if (didRequest.current) return;
    if (!config || !authority || isNok) return;

    didRequest.current = true;
    mutate({ authority, status: status ?? "" }, config.url);
  }, [authority, config, isNok, mutate, status]);

  useEffect(() => {
    if (!isSuccess && !isNok && !isError) return;
    clearPaymentReceiptDraft();
  }, [isError, isNok, isSuccess]);

  const isInvalid = !kind || !authority || !config;
  const isFailed = isInvalid || isNok || isError;
  const showPending = !isFailed && (isPending || (!isSuccess && !isError));
  const showSuccess = isSuccess && !isFailed;

  const copy =
    config?.copy ??
    VERIFY_BY_KIND.topup.copy;

  const amountLabel = formatTomanAmount(receipt?.amountToman);
  const trackingNumber = authority || WALLET_PLACEHOLDER;
  const dateTime = formatPaymentDateTime(receipt?.startedAt ?? fallbackNow);
  const purpose = copy.purpose;

  const successRows: DetailRow[] = [
    { label: "بابت", value: purpose },
    { label: "شماره پیگیری", value: trackingNumber },
    { label: "تاریخ و ساعت", value: dateTime },
  ];

  const failRows: DetailRow[] = [
    { label: "بابت", value: purpose },
    { label: "شماره پیگیری", value: trackingNumber },
    {
      label: "وضعیت",
      value: "ناموفق",
      valueClassName: "text-font-error",
    },
    { label: "تاریخ و ساعت", value: dateTime },
  ];

  return (
    <div className="p-16x flex flex-1 items-center justify-center">
      <div className="border-border-subtle bg-surface-defaultWhite rounded-12r p-24x gap-24x flex w-full max-w-[480px] flex-col border">
        {showPending ? (
          <div className="gap-16x flex flex-col items-center text-center">
            <LoadingSpinner fullPage={false} className="min-h-20 w-full" />
            <p className="body-base text-font-neutral">
              در حال بررسی وضعیت پرداخت...
            </p>
          </div>
        ) : (
          <>
            <div className="gap-12x flex flex-col items-center text-center">
              <span
                className={cn(
                  "rounded-12r flex size-14 items-center justify-center border",
                  showSuccess
                    ? "border-border-success bg-surface-successSubtle text-font-success"
                    : "border-border-error bg-surface-errorSubtle text-font-error",
                )}
              >
                {showSuccess ? (
                  <IconCheck width={28} height={28} />
                ) : (
                  <IconDangerTriangle width={28} height={28} />
                )}
              </span>

              <div className="gap-8x flex flex-col">
                <h1 className="heading-b5 text-font-default">
                  {showSuccess
                    ? "پرداخت با موفقیت انجام شد"
                    : "پرداخت انجام نشد"}
                </h1>
                <p className="body-base text-font-neutral">
                  {showSuccess
                    ? copy.successDescription
                    : copy.failDescription}
                </p>
              </div>
            </div>

            <div className="bg-surface-default rounded-12r p-16x gap-8x flex flex-col items-center text-center">
              <span className="body-xs text-font-neutral">مبلغ پرداخت‌شده</span>
              <span className="heading-b4 text-font-default">{amountLabel}</span>
            </div>

            <DetailRows rows={showSuccess ? successRows : failRows} />

            {showSuccess ? (
              <div className="bg-surface-brandSubtle text-font-brand rounded-12r p-12x body-base text-center">
                {copy.successInfo}
              </div>
            ) : (
              <div className="bg-surface-warningSubtle text-font-warning rounded-12r p-12x body-base text-center">
                {FAIL_INFO}
              </div>
            )}

            <div className="gap-12x flex w-full">
              <Link href={AllTab.enterPlatform.link} className="min-w-0 flex-1">
                <Button color="ghost" className="w-full">
                  بازگشت به پنل
                </Button>
              </Link>
              {showSuccess ? (
                <Link
                  href={AllTab.financialTransactions.link}
                  className="min-w-0 flex-1"
                >
                  <Button className="w-full">مشاهده تراکنش</Button>
                </Link>
              ) : (
                <Button className="min-w-0 flex-1" onPress={noOp}>
                  تلاش مجدد
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentVerify;
