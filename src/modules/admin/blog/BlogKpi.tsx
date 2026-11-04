import KpiCard from "@/components/KpiCard";
import React from "react";

const BlogKpi = () => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard title="کل مقالات" variant="outlined" color="white" />
      <KpiCard title="منتشرشده" variant="outlined" color="white" />
      <KpiCard title="پیش‌نویس" variant="outlined" color="white" />
      <KpiCard title="زمان‌بندی‌شده" variant="outlined" color="white" />
    </div>
  );
};

export default BlogKpi;
