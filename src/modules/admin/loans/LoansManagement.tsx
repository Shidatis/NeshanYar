"use client";
import { IconWalletMoney } from "icons";
import LoanManagementTable from "./LoansManagementTable";
import LoanManagementKPI from "./LoansManagementKPI";
import LoanManagementFilters from "./LoansManagementFilters";

const LoanManagement = () => {
  return (
    <div className="gap-32x py-16x flex flex-col">
      <div className="gap-8x px-16x flex flex-col">
        <div className="gap-8x flex flex-row items-center">
          <IconWalletMoney />
          <h5 className="heading-b5">مدیریت وام و تسهیلات</h5>
        </div>
        <p className="body-base">
          بررسی درخواست‌های مشستریان تابلوسازان و پیگیری وضعیت تسهیلات
        </p>
      </div>
      <LoanManagementKPI />
      <LoanManagementFilters />
      <LoanManagementTable />
    </div>
  );
};

export default LoanManagement;
