"use client";

import KpiCard from "@/components/KpiCard";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { formatMediaBytes } from "./media.format";
import type { MediaSummaryResponse } from "./media.types";

const MediaKpis = () => {
  const { data } = useApiQuery<MediaSummaryResponse>({
    url: GetApi.mediaSummary.url,
    queryKey: GetApi.mediaSummary.key,
    hasToast: false,
  });

  const summary = data?.data;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل رسانه‌ها"
        value={summary?.totalCount}
        description="همه فایل‌های ثبت‌شده"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="تصاویر"
        value={summary?.imageCount}
        description="رسانه‌های تصویری"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="ویدیوها"
        value={summary?.videoCount}
        description="رسانه‌های ویدیویی"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="حجم کل"
        value={
          summary?.totalSizeBytes == null
            ? "---"
            : formatMediaBytes(summary.totalSizeBytes)
        }
        description="مجموع حجم فایل‌ها"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
    </div>
  );
};

export default MediaKpis;
