"use client";

import { useState } from "react";
import AccountingAddUserModal from "./AccountingAddUserModal";
import AccountingUserFilters from "./AccountingUserFilters";
import AccountingUserKpis from "./AccountingUserKpis";
import AccountingUserTable from "./AccountingUserTable";
import { IconAdd, IconUsersGroupRounded } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";

export default function AccountingUsers() {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const addUserButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={() => setIsAddUserOpen(true)}
    >
      افزودن کاربر جدید
    </Button>
  );

  return (
    <>
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 shadow sm:hidden">
        {addUserButton}
      </div>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex items-center justify-between">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconUsersGroupRounded aria-hidden="true" />
              {AllTab.accountingUsers.label}
            </h1>
            <p className="body-base">
              افرادی که به تابلویار دسترسی دارند را مدیریت کنید و نقش و سطح دسترسی
              هر کاربر را مشخص کنید.
            </p>
          </div>
          <div className="hidden shrink-0 sm:block">{addUserButton}</div>
        </header>
        <AccountingUserKpis />
        <AccountingUserFilters />
        <AccountingUserTable />
      </div>
      <AccountingAddUserModal
        isOpen={isAddUserOpen}
        onOpenChange={setIsAddUserOpen}
      />
    </>
  );
}
