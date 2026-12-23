"use client";

import KpiCard from "@/components/KpiCard";
import { useModalRef } from "st/hooks/ModalRef";
import SmsCreditCard from "./SmsCreditCard";
import SmsCreditModal from "./SmsCreditModal";
import { useSmsSummary } from "./useSmsPanel";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const tomanUnit = (value?: number | null) =>
  value == null ? undefined : "تومان";

const SmsPanelStats = () => {
  const summary = useSmsSummary();
  const creditRef = useModalRef();
  const { canOperate } = usePlanAccess();
  const canWriteSms = canOperate("sms");

  return (
    <>
      <div className="gap-16x grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="اعتبار قابل استفاده"
          value={summary?.creditToman}
          valueText={tomanUnit(summary?.creditToman)}
          description="افزایش اعتبار"
          // descriptionClassName="body-base font-bold"
          color="white"
          variant="outlined"
        />
        <KpiCard
          title="ارسال این ماه"
          value={summary?.sentThisMonth}
          description="پیامک ارسال شده"
          descriptionClassName="text-font-neutral"
          color="white"
          variant="outlined"
        />
        <KpiCard
          title="هزینه این ماه"
          value={summary?.costThisMonthToman}
          description="تومان از اعتبار شما این ماه استفاده شده است"
          descriptionClassName="text-font-neutral"
          color="white"
          variant="outlined"
        />
        <SmsCreditCard
          onBuy={() => creditRef.current.open()}
          smsCreditParts={summary?.smsCreditParts}
          planLocked={!canWriteSms}
          planFeature="sms"
        />
      </div>
      <SmsCreditModal ref={creditRef} />
    </>
  );
};

export default SmsPanelStats;
