"use client";

import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import ProactiveErrorsFilters from "./ProactiveErrorsFilters";
import ProactiveErrorsTable from "./ProactiveErrorsTable";
import type { ProactiveOptionsResponse } from "./proactiveSupport.types";

const ProactiveErrors = () => {
  const { data: optionsResponse } = useApiQuery<ProactiveOptionsResponse>({
    url: GetApi.adminProactiveSupportOptions.url,
    queryKey: GetApi.adminProactiveSupportOptions.key,
    hasToast: false,
  });
  const urgentAfter = optionsResponse?.data?.errorUrgentAfter;

  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-4x flex flex-col">
        <h1 className="heading-b5 text-font-default">خطاهای ثبت‌شده</h1>
        <p className="body-base text-font-neutral">
          خطاهای دریافتی از بک‌اند در زمان انجام عملیات کاربران را بررسی کنید.
        </p>
      </div>

      {urgentAfter != null ? (
        <div
          role="note"
          className="border-border-accentSubtle bg-surface-accentSubtle text-font-accent p-12x body-base rounded-12r border"
        >
          ! موارد فوری در صورت تکرار یک خطا با تعداد رخداد بیش از{" "}
          {String(urgentAfter)} بار می‌باشد.
        </div>
      ) : null}

      <ProactiveErrorsFilters />
      <ProactiveErrorsTable />
    </div>
  );
};

export default ProactiveErrors;
