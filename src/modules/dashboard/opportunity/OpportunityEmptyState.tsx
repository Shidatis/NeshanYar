"use client";

import Image from "next/image";
import { cn } from "st/utils/utils";

type OpportunityEmptyStateProps = {
  className?: string;
};

const OpportunityEmptyState = ({ className }: OpportunityEmptyStateProps) => {
  return (
    <div
      className={cn(
        "gap-24x flex w-full flex-col items-center text-center lg:items-start lg:text-start",
        className,
      )}
    >
      <Image
        src="/images/empty-states/opportunity-first.svg"
        alt=""
        width={300}
        height={175}
        className="h-[175px] w-[300px] shrink-0 object-contain"
        unoptimized
      />
      <div className="gap-16x text-font-default flex w-full flex-col items-center lg:items-start">
        <div className="gap-8x flex flex-col items-center lg:items-start">
          <h5 className="heading-b5">اولین فرصت فروش رو ایجاد کن!</h5>
          <p className="body-md">
            معامله‌های در جریان، بالا منتظرتن تا به نتیجه برسن.
          </p>
        </div>
        <p className="body-base max-w-xl">
          اینجا تمام مسیر فروش—از اولین تماس تا بسته شدن معامله جلوی چشمته. حالا
          وقتشه فرصت‌های واقعی خودت رو اضافه کنی.
        </p>
      </div>
    </div>
  );
};

export default OpportunityEmptyState;
