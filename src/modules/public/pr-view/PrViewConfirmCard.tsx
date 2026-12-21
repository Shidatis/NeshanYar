"use client";

import Checkbox from "st/components/Form/Checkbox";
import Button from "st/components/Button";
import { SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { useRouter } from "next/navigation";
import { useState } from "react";

const PrViewConfirmCard = ({
  token,
  status,
  finalToman,
  workspacePhone,
}: {
  token: string;
  status: string;
  finalToman: number;
  workspacePhone: string;
}) => {
  const router = useRouter();
  const [isReviewed, setIsReviewed] = useState(false);
  const [isApproved, setIsApproved] = useState(status === "approved");

  const { mutate: approve, isPending } = useApiMutation<
    unknown,
    Record<string, never>
  >({
    url: SendApi.approvePublicProforma(token),
    method: "POST",
    successMessage: "پیش‌فاکتور با موفقیت تایید شد",
    onSuccess: () => {
      setIsApproved(true);
      router.refresh();
    },
  });

  return (
    <div className="border-border-default p-24x gap-16x bg-surface-default rounded-16r flex flex-col border">
      <h6 className="heading-6 pb-12x border-border-subtle border-b border-dashed">
        تایید پیش‌فاکتور
      </h6>

      <div className="gap-8x flex flex-col">
        <span className="body-base text-font-neutral">مبلغ قابل تایید</span>
        <span className="heading-b6">{formatNumber(finalToman)} تومان</span>
      </div>

      {isApproved ? (
        <div className="gap-8x flex flex-col">
          <h6 className="heading-6 text-font-success">پیش‌فاکتور تایید شد</h6>
          <p className="body-base text-font-neutral">
            تایید شما ثبت شد. در صورت نیاز می‌توانید با تابلوسازی در تماس باشید.
          </p>
        </div>
      ) : (
        <>
          <div className="gap-8x flex flex-col">
            <h6 className="heading-6">نظرتان درباره پیش‌فاکتور چیست؟</h6>
            <p className="body-base text-font-neutral">
              می‌توانید پیشنهاد را تأیید کنید یا برای اصلاح جزئیات، با ما در
              تماس باشید.
            </p>
          </div>

          <Checkbox
            label="اقلام، مبلغ و شرایط پیش‌فاکتور را مطالعه کردم."
            value={isReviewed}
            onChange={setIsReviewed}
          />
        </>
      )}

      <div className="gap-8x flex flex-col">
        {!isApproved ? (
          <Button
            className="w-full"
            isDisabled={!isReviewed || isPending}
            isPending={isPending}
            onPress={() => approve({})}
          >
            تایید پیش‌فاکتور
          </Button>
        ) : null}
        {workspacePhone ? (
          <a
            href={`tel:${workspacePhone}`}
            className="body-base border-border-brandSubtle bg-surface-brandSubtle text-font-brand hover:border-border-brand hover:bg-surface-brandMuted gap-8x px-12x rounded-8r flex h-9 w-full items-center justify-center border transition-colors"
          >
            تماس با تابلوسازی
          </a>
        ) : (
          <Button className="w-full" color="ghost" isDisabled>
            تماس با تابلوسازی
          </Button>
        )}
      </div>
    </div>
  );
};

export default PrViewConfirmCard;
