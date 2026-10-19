import KpiCard from "@/components/KpiCard";
import { MOCK_TICKET_STATS } from "./tickets.mock";

const TicketsStats = () => {
  const { total, awaitingReply, inReview, closed } = MOCK_TICKET_STATS;

  return (
    <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل تیکت‌ها"
        value={total}
        description="در تمام وضعیت‌ها"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند پاسخ"
        value={awaitingReply}
        description="مورد تیکت در انتظار پاسخ شما است"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="در حال بررسی"
        value={inReview}
        description="در حال رسیدگی توسط تیم تابلویار"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="بسته شده"
        value={closed}
        description="تیکت‌هایی که به نتیجه رسیده‌اند."
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default TicketsStats;
