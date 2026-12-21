'use client'
import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import { IBlogSummary } from "../blog.meta";

const BlogKpi = () => {

  const { data } = useListContainer()

  const summary: IBlogSummary = data?.data?.summary

  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard title="کل مقالات" variant="outlined" color="white" value={summary?.total} />
      <KpiCard title="منتشرشده" variant="outlined" color="white" value={summary?.published} />
      <KpiCard title="پیش‌نویس" variant="outlined" color="white" value={summary?.draft} />
      <KpiCard title="زمان‌بندی‌شده" variant="outlined" color="white" value={summary?.scheduled} />
    </div>
  );
};

export default BlogKpi;
