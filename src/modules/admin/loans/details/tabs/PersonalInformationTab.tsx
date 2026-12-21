import KpiCard from "@/components/KpiCard";
import type { LoanManagementDetailData } from "@/modules/admin/loans/details/loanManagementDetail.types";

type PersonalInformationTabProps = {
  loanData?: LoanManagementDetailData;
};

const formatBirthDate = (loanData?: LoanManagementDetailData) => {
  if (!loanData) return undefined;
  const { birthYear, birthMonth, birthDay } = loanData;
  if (!birthYear && !birthMonth && !birthDay) return undefined;
  return `${birthYear}/${birthMonth}/${birthDay}`;
};

const PersonalInformationTab = ({ loanData }: PersonalInformationTabProps) => {
  return (
    <div className="gap-32x flex flex-col">
      <div className="gap-8x flex flex-col">
        <h6 className="heading-b6">احراز هویت مشتری</h6>
        <p className="body-base">
          از این بخش اطلاعات مربوط به شخص درخواست دهنده را مشاهده کنید.
        </p>
      </div>
      <div className="gap-16x grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          title="نام و نام‌خانوادگی"
          value={loanData?.fullName}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="نام پدر"
          value={loanData?.fatherName}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="شماره شناسنامه"
          value={loanData?.identityNumber}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="شهر صدور شناسنامه"
          value={loanData?.identityIssueCity}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="کدپستی"
          value={loanData?.postalCode}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="شغل"
          value={loanData?.job}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="تاریخ تولد"
          value={formatBirthDate(loanData)}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="آدرس محل سکونت"
          value={loanData?.homeAddress}
          color="neutral"
          className="bg-surface-default"
        />
        <KpiCard
          title="آدرس محل فعالیت"
          value={loanData?.workAddress}
          color="neutral"
          className="bg-surface-default md:col-span-2 lg:col-span-1"
        />
      </div>
    </div>
  );
};

export default PersonalInformationTab;
