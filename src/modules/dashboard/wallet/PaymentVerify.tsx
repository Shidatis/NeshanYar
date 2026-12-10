"use client";

import { useQueryClient } from "@tanstack/react-query";
import { IconCheck, IconDangerTriangle } from "icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Button from "st/components/Button";
import LoadingSpinner from "st/components/LoadingSpinner";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import { cn } from "st/utils/utils";

const PaymentVerify = () => {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const authority = searchParams.get("Authority");
  const status = searchParams.get("Status");

  const { isSuccess, isError } = useApiQuery({
    url: GetApi.subscriptionPaymentVerify.url,
    queryKey: GetApi.subscriptionPaymentVerify.key,
    params: { Authority: authority ?? undefined, Status: status ?? undefined },
    hasToast: false,
    queryOptions: { enabled: Boolean(authority), retry: false },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: GetApi.currentSubscription.key,
      }),
  });

  const isFailed = !authority || isError;
  const isPending = !isSuccess && !isFailed;

  return (
    <div className="p-16x flex flex-1 items-center justify-center">
      <div className="border-border-subtle bg-surface-defaultWhite rounded-12r p-24x gap-16x flex w-full max-w-[480px] flex-col items-center border text-center">
        {isPending ? (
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
                isSuccess
                  ? "bg-success-50 text-success-500"
                  : "bg-error-50 text-error-500",
              )}
            >
              {isSuccess ? (
                <IconCheck width={28} height={28} />
              ) : (
                <IconDangerTriangle width={28} height={28} />
              )}
            </span>
            <h1 className="heading-b5">
              {isSuccess ? "پرداخت موفق" : "پرداخت ناموفق"}
            </h1>
            <p className="body-base text-font-neutral">
              {isSuccess
                ? "اشتراک شما با موفقیت فعال شد."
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
