"use client";

import KpiCard from "@/components/KpiCard";

type OpportunityKpisProps = {
  activeCount?: number;
  funnelValue?: number | string;
  needsFollowUp?: number;
  readyToConvert?: number;
};

const OpportunityKpis = ({
  activeCount,
  funnelValue,
  needsFollowUp,
  readyToConvert,
}: OpportunityKpisProps) => {
  return (
    <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        title="کل فرصت‌های فعال"
        description="در چرخه فروش"
        value={activeCount}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="ارزش کل قیف"
        description="ارزش قیمتی تمام فرصت‌های فروش شما"
        value={typeof funnelValue === "number" ? funnelValue : undefined}
        valueText={typeof funnelValue === "string" ? funnelValue : undefined}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="نیازمند پیگیری"
        description="ارزیابی و جذب / آگاهی"
        value={needsFollowUp}
        color="white"
        variant="outlined"
      />
      <KpiCard
        title="آماده تبدیل"
        description="پیش‌فاکتور منتظر تایید"
        value={readyToConvert}
        color="white"
        variant="outlined"
      />
    </div>
  );
};

export default OpportunityKpis;
