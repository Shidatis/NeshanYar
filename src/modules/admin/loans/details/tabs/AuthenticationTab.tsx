import KpiCard from "@/components/KpiCard";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";

type AuthenticationTabProps = {
  loanData?: LoanManagementDetailData;
};

const AuthenticationTab = ({ loanData }: AuthenticationTabProps) => {
  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">احراز هویت مشتری</h6>
        <p className="body-base">
          از این بخش اطلاعات مربوط به احراز هویت مشتری را مشاهده کنید.
        </p>
      </div>
      <div className="gap-16x flex flex-col">
        <KpiCard
          title="کد ملی"
          value={loanData?.nationalCode}
          color="neutral"
          className="bg-surface-default hover:scale-100"
        />
        <KpiCard
          title="شماره تماس"
          value={loanData?.mobile}
          color="neutral"
          className="bg-surface-default hover:scale-100"
        />
        <KpiCard
          title="وضعیت تطابق"
          value={
            loanData
              ? loanData.shahkarMatched
                ? "تطبیق شده"
                : "تطبیق نشده"
              : undefined
          }
          color="neutral"
          className="bg-surface-default hover:scale-100"
        />
      </div>
    </div>
  );
};

export default AuthenticationTab;
