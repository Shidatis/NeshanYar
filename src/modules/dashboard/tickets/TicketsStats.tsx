import KpiCard from "@/components/KpiCard";
import { useListContainer } from "st/components/ListContainer";
import type { TicketsResponse } from "./ticket.types";

const TicketsStats = () => {
  const { data } = useListContainer();

  const summary = (data as TicketsResponse)?.data?.summary ?? {
    total: 0,
    needsReply: 0,
    inReview: 0,
    closed: 0,
  };

  return (
    <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل تیکت‌ها"
        value={summary.total}
        description="در تمام وضعیت‌ها"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند پاسخ"
        value={summary.needsReply}
        description="مورد تیکت در انتظار پاسخ شما است"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="در حال بررسی"
        value={summary.inReview}
        description="در حال رسیدگی توسط تیم تابلویار"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="بسته شده"
        value={summary.closed}
        description="تیکت‌هایی که به نتیجه رسیده‌اند."
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default TicketsStats;
