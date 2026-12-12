"use client";

import KpiCard from "@/components/KpiCard";
import type { MediaItem } from "./media.types";

const MediaKpis = ({ items }: { items: MediaItem[] }) => {
  const total = items.length;
  const videos = items.filter((item) => item.type === "video").length;
  const images = items.filter((item) => item.type === "image").length;
  const documents = items.filter((item) => item.type === "document").length;

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل رسانه‌ها"
        value={String(total)}
        description="همه فایل‌های ثبت‌شده"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="ویدیوها"
        value={String(videos)}
        description="رسانه‌های ویدیویی"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="تصاویر"
        value={String(images)}
        description="رسانه‌های تصویری"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
      <KpiCard
        title="اسناد"
        value={String(documents)}
        description="فایل‌های سندی"
        color="white"
        variant="outlined"
        descriptionClassName="text-font-neutral"
      />
    </div>
  );
};

export default MediaKpis;
