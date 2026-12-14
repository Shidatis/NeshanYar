"use client";

import { useQueryClient } from "@tanstack/react-query";
import { IconCheck, IconDangerTriangle } from "icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiMutation } from "st/hooks/useApi";
import { cn } from "st/utils/utils";
import type {
  PaymentVerifyBody,
  PaymentVerifyKind,
} from "./wallet.types";

const VERIFY_BY_KIND: Record<
  PaymentVerifyKind,
  {
    url: string;
    successMessage: string;
    invalidateKeys: readonly (readonly unknown[])[];
  }
> = {
  subscription: {
    url: SendApi.subscriptionPaymentVerify,
    successMessage: "اشتراک شما با موفقیت فعال شد.",
    invalidateKeys: [GetApi.currentSubscription.key],
  },
  sms: {
    url: SendApi.walletSmsCreditVerify,
    successMessage: "اعتبار پنل پیامکی با موفقیت افزایش یافت.",
    invalidateKeys: [GetApi.wallet.key],
  },
  topup: {
    url: SendApi.walletTopupVerify,
    successMessage: "موجودی کیف‌پول با موفقیت افزایش یافت.",
    invalidateKeys: [GetApi.wallet.key, GetApi.financialTransactions.key],
  },
};

const isPaymentVerifyKind = (value: string | null): value is PaymentVerifyKind =>
  value === "subscription" || value === "sms" || value === "topup";

const PaymentVerify = () => {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const didRequest = useRef(false);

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
    if (didRequest.current) return;
    if (!config || !authority || isNok) return;

    didRequest.current = true;
    mutate(
      { authority, status: status ?? "" },
      config.url,
    );
  }, [authority, config, isNok, mutate, status]);

  const isInvalid = !kind || !authority || !config;
  const isFailed = isInvalid || isNok || isError;
  const showPending =
    !isFailed && (isPending || (!isSuccess && !isError));
  const showSuccess = isSuccess && !isFailed;

  return (
    <div className="p-16x flex flex-1 items-center justify-center">
      <div className="border-border-subtle bg-surface-defaultWhite rounded-12r p-24x gap-16x flex w-full max-w-[480px] flex-col items-center border text-center">
        {showPending ? (
          <>
            <LoadingSpinner fullPage={false} className="min-h-20 w-full" />
            <p className="body-base text-font-neutral">
              در حال بررسی وضعیت پرداخت...
            </p>
          </>
        ) : (
          <>
            <span
              className={cn(
                "flex size-14 items-center justify-center rounded-full",
                showSuccess
                  ? "bg-success-50 text-success-500"
                  : "bg-error-50 text-error-500",
              )}
            >
              {showSuccess ? (
                <IconCheck width={28} height={28} />
              ) : (
                <IconDangerTriangle width={28} height={28} />
              )}
            </span>
            <h1 className="heading-b5">
              {showSuccess ? "پرداخت موفق" : "پرداخت ناموفق"}
            </h1>
            <p className="body-base text-font-neutral">
              {showSuccess
                ? (config?.successMessage ?? "پرداخت با موفقیت انجام شد.")
                : "پرداخت انجام نشد. در صورت کسر وجه، مبلغ به حساب شما بازگردانده می‌شود."}
            </p>
            <Link href={AllTab.enterPlatform.link} className="w-full">
              <Button className="w-full">بازگشت به داشبورد</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentVerify;
