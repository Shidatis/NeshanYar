import KpiCard from "@/components/KpiCard";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";

type PlanTabProps = {
  loanData?: LoanManagementDetailData;
};

const PlanTab = ({ loanData }: PlanTabProps) => {
  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">احراز هویت مشتری</h6>
        <p className="body-base">
          از این بخش اطلاعات مربوط به طرح انتخاب شده مشتری را مشاهده کنید.
        </p>
      </div>
      <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="طرح انتخاب شده"
          value={loanData?.planTitle}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="مبلغ درخواستی"
          value={loanData?.requestedAmountToman}
          color="neutral"
          className="bg-surface-default"
          valueText="تومان"
        />
        <KpiCard
          title="تعداد اقساط"
          value={loanData?.installmentCount}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="فاصله اقساط (ماه)"
          value={loanData?.installmentIntervalMonths}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="مبلغ هر قسط"
          value={loanData?.installmentAmountToman ?? undefined}
          color="neutral"
          className="bg-surface-default"
          valueText={
            loanData?.installmentAmountToman != null ? "تومان" : undefined
          }
        />
        <KpiCard
          title="مبلغ پرداخت نهایی"
          value={loanData?.finalPaymentToman ?? undefined}
          color="neutral"
          className="bg-surface-default"
          valueText={loanData?.finalPaymentToman != null ? "تومان" : undefined}
        />
      </div>
    </div>
  );
};

export default PlanTab;
