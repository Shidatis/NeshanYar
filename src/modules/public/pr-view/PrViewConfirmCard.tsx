"use client";

import Checkbox from "st/components/Form/Checkbox";
import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { useState } from "react";

const PrViewConfirmCard = ({
  finalToman,
  workspacePhone,
}: {
  finalToman: number;
  workspacePhone: string;
}) => {
  const [isReviewed, setIsReviewed] = useState(false);

  return (
    <div className="border-border-default p-24x gap-16x bg-surface-default rounded-16r flex flex-col border">
      <h6 className="heading-6 pb-12x border-border-subtle border-b border-dashed">
        تایید پیش‌فاکتور
      </h6>

      <div className="gap-8x flex flex-col">
        <span className="body-base text-font-neutral">مبلغ قابل تایید</span>
        <span className="heading-b6">{formatNumber(finalToman)} تومان</span>
      </div>

      <div className="gap-8x flex flex-col">
        <h6 className="heading-6">نظرتان درباره پیش‌فاکتور چیست؟</h6>
        <p className="body-base text-font-neutral">
          می‌توانید پیشنهاد را تأیید کنید یا برای اصلاح جزئیات، با ما در تماس
          باشید.
        </p>
      </div>

      <Checkbox
        label="اقلام، مبلغ و شرایط پیش‌فاکتور را مطالعه کردم."
        value={isReviewed}
        onChange={setIsReviewed}
      />

      <div className="gap-8x flex flex-col">
        <Button className="w-full" isDisabled={!isReviewed}>
          تایید پیش‌فاکتور
        </Button>
        {workspacePhone ? (
          <a
            href={`tel:${workspacePhone}`}
            className="body-base border-border-brandSubtle bg-surface-brandSubtle text-font-brand hover:border-border-brand hover:bg-surface-brandMuted gap-8x px-12x flex h-9 w-full items-center justify-center rounded-8r border transition-colors"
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
