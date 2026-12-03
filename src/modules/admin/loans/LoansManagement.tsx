"use client";
import Button from "st/components/Button";
import { IconAdd, IconDownload, IconWalletMoney } from "icons";
import { useRouter } from "next/navigation";
import LoanManagementTable from "./LoansManagementTable";
import LoanManagementKPI from "./LoansManagementKPI";
import LoanManagementFilters from "./LoansManagementFilters";

const LoanManagement = () => {
  const router = useRouter();
  return (
    <div className="gap-32x p-16x flex flex-col">
      <div className="gap-16x flex flex-col md:flex-row-reverse md:items-center md:justify-between">
        <Button
          iconLeft={<IconDownload width={24} height={24} />}
          onPress={() => router.push("/dashboard/loans/new")}
        >
          دریافت گزارش
        </Button>
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex flex-row items-center">
            <IconWalletMoney />
            <h5 className="heading-b5">مدیریت وام و تسهیلات</h5>
          </div>
          <p className="body-base">
            بررسی درخواست‌های مشستریان تابلوسازان و پیگیری وضعیت تسهیلات
          </p>
        </div>
      </div>
      <LoanManagementKPI />
      <LoanManagementFilters />
      <LoanManagementTable />
    </div>
  );
};

export default LoanManagement;
