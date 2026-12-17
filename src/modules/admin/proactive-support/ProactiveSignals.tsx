"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import ProactiveSignalsFilters from "./ProactiveSignalsFilters";
import ProactiveSignalsTable from "./ProactiveSignalsTable";
import type {
  ProactiveOptionsResponse,
  ProactiveSignalsListResponse,
} from "./proactiveSupport.types";

const ProactiveSignals = () => {
  const searchParams = useSearchParams();
  const { filters, data } = useListContainer();
  const list = (data as ProactiveSignalsListResponse | undefined)?.data;
  const items = list?.items ?? [];

  const groupFilter =
    (typeof filters.group === "string" ? filters.group : undefined) ||
    searchParams.get("f_group") ||
    undefined;
  const codeFilter =
    (typeof filters.code === "string" ? filters.code : undefined) ||
    searchParams.get("f_code") ||
    undefined;

  const sample = items[0];
  const groupTitle =
    searchParams.get("groupTitle") ||
    (groupFilter && codeFilter ? sample?.groupTitle : undefined) ||
    undefined;
  const codeTitle =
    searchParams.get("codeTitle") ||
    (groupFilter && codeFilter ? sample?.codeTitle : undefined) ||
    undefined;

  const showCategoryContext = Boolean(
    searchParams.get("groupTitle") ||
    searchParams.get("codeTitle") ||
    (groupFilter && codeFilter),
  );

  const pageTitle = showCategoryContext
    ? codeTitle || "سیگنال‌های فیلترشده"
    : AllTab.adminProactiveSupportSignals.label;

  const { data: optionsResponse } = useApiQuery<ProactiveOptionsResponse>({
    url: GetApi.adminProactiveSupportOptions.url,
    queryKey: GetApi.adminProactiveSupportOptions.key,
    hasToast: false,
  });
  const urgentAfter = optionsResponse?.data?.signalUrgentAfter;

  return (
    <div className="p-16x gap-16x grid">
      {showCategoryContext ? (
        <div className="gap-12x flex flex-col">
          <nav
            aria-label="مسیر صفحه"
            className="body-base gap-4x flex w-full flex-wrap items-center"
          >
            <Link
              href={AllTab.adminProactiveSupportDashboard.link}
              className="text-font-neutral hover:underline"
            >
              {AllTab.adminProactiveSupport.label}
            </Link>
            {groupTitle ? (
              <>
                <span className="text-font-neutral">/</span>
                <span className="text-font-neutral">{groupTitle}</span>
              </>
            ) : null}
            {codeTitle ? (
              <>
                <span className="text-font-neutral">/</span>
                <span className="text-font-brand">{codeTitle}</span>
              </>
            ) : null}
          </nav>
          <div className="gap-4x flex flex-col">
            <h1 className="heading-b5 text-font-default">{pageTitle}</h1>
            <p className="body-base text-font-neutral">
              فقط موارد مربوط به این دسته‌بندی نمایش داده می‌شود
            </p>
          </div>
        </div>
      ) : (
        <div className="gap-4x flex flex-col">
          <h1 className="heading-b5 text-font-default">{pageTitle}</h1>
          <p className="body-base text-font-neutral">
            همه سیگنال‌های ثبت شده را مشاهده و مدیریت کنید
          </p>
        </div>
      )}

      {urgentAfter != null ? (
        <div
          role="note"
          className="border-border-accentSubtle bg-surface-accentSubtle text-font-accent p-12x body-base rounded-12r border"
        >
          ! موارد فوری در صورت تکرار یک سیگنال از سمت کاربر به تعداد بیشتر از{" "}
          {String(urgentAfter)} بار تعلق می‌گیرد
        </div>
      ) : null}

      <ProactiveSignalsFilters showSignalTypeFilter={!showCategoryContext} />
      <ProactiveSignalsTable
        variant={showCategoryContext ? "category" : "all"}
      />
    </div>
  );
};

export default ProactiveSignals;
