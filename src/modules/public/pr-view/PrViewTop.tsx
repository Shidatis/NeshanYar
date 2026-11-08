import { IconBill } from "icons";
import React from "react";

const PrViewTop = ({ workspaceName }: { workspaceName: string }) => {
  return (
    <div className="gap-16x flex flex-col justify-between md:flex-row md:items-end">
      <div className="gap-16x flex items-center">
        <div className="bg-primary-500 flex h-[52px] w-[52px] items-center justify-center rounded-full">
          <IconBill className="text-surface-defaultWhite" />
        </div>
        <div className="gap-8x flex flex-col">
          <h6 className="heading-b6">{workspaceName}</h6>
          <p className="body-base">پیش‌فاکتور آنلاین، ارائه شده از تابلویار</p>
        </div>
      </div>
      <p className="heading-b5 text-font-brand">
        این صفحه مخصوص مشاهده پیش‌فاکتور شما است.
      </p>
    </div>
  );
};

export default PrViewTop;
