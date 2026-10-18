import KpiCard from "@/components/KpiCard";
import { MOCK_SMS_PANEL_STATS } from "./smsPanel.mock";

const SmsPanelStats = () => {
  const { credit, sentThisMonth, costThisMonth } = MOCK_SMS_PANEL_STATS;

  return (
    <div className="gap-16x grid grid-cols-1 md:grid-cols-3">
      <KpiCard
        title="اعتبار قابل استفاده"
        value={credit}
        valueText="تومان"
        description="افزایش اعتبار"
        // descriptionClassName="body-base font-bold"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="ارسال این ماه"
        value={sentThisMonth}
        description="پیامک ارسال شده"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="هزینه این ماه"
        value={costThisMonth}
        description="تومان از اعتبار شما این ماه استفاده شده است"
        descriptionClassName="text-font-neutral"
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default SmsPanelStats;
