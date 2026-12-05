"use client";
import Button from "st/components/Button";
import { IconDownload, IconWalletMoney } from "icons";
import LoanManagementTable from "./LoansManagementTable";
import LoanManagementKPI from "./LoansManagementKPI";
import LoanManagementFilters from "./LoansManagementFilters";

const LoanManagement = () => {
  return (
    <div className="gap-32x py-32x flex flex-col">
      <div className="gap-16x flex flex-col md:flex-row-reverse md:items-center md:justify-between">
        <div className="shadow-bDefault2 p-16x md:shadow-none">
          <Button
            iconLeft={<IconDownload width={24} height={24} />}
            // onPress={() => router.push("/dashboard/loans/new")}
            className="w-full"
          >
            دریافت گزارش
          </Button>
        </div>
        <div className="gap-8x px-16x flex flex-col">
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
