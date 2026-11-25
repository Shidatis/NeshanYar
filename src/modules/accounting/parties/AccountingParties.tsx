"use client";

import { IconAdd, IconUsersGroupTwoRounded } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import AccountingPartiesFilters from "./AccountingPartiesFilters";
import AccountingPartiesKpis from "./AccountingPartiesKpis";
import AccountingPartiesTable from "./AccountingPartiesTable";
import AccountingPartyFormModal from "./AccountingPartyFormModal";
import AccountingPartyLedgerModal from "./AccountingPartyLedgerModal";
import type { AccountingParty } from "./parties.types";

export default function AccountingParties() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingParty, setEditingParty] = useState<AccountingParty | null>(
    null,
  );
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);
  const [ledgerParty, setLedgerParty] = useState<AccountingParty | null>(null);

  const openAdd = () => {
    setEditingParty(null);
    setIsFormOpen(true);
  };

  const openEdit = (party: AccountingParty) => {
    setEditingParty(party);
    setIsFormOpen(true);
  };

  const openSettle = (party: AccountingParty) => {
    setLedgerParty(party);
    setIsLedgerOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) setEditingParty(null);
  };

  const handleLedgerOpenChange = (open: boolean) => {
    setIsLedgerOpen(open);
    if (!open) setLedgerParty(null);
  };

  const addButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={openAdd}
    >
      افزودن کاربر جدید
    </Button>
  );

  return (
    <>
      <div className="p-16x bg-surface-defaultWhite sticky top-0 z-50 shadow sm:hidden">
        {addButton}
      </div>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex items-center justify-between">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconUsersGroupTwoRounded aria-hidden="true" />
              {AllTab.accountingParties.label}
            </h1>
            <p className="body-base">
              اطلاعات مشتریان، تامین‌کنندگان و پرسنل را ثبت کنید و سوابق مالی و
              حساب‌های مرتبط با آن‌ها را مدیریت کنید.
            </p>
          </div>
          <div className="hidden shrink-0 sm:block">{addButton}</div>
        </header>
        <AccountingPartiesKpis />
        <AccountingPartiesFilters />
        <AccountingPartiesTable onEdit={openEdit} onSettle={openSettle} />
      </div>
      <AccountingPartyFormModal
        isOpen={isFormOpen}
        onOpenChange={handleFormOpenChange}
        party={editingParty}
      />
      <AccountingPartyLedgerModal
        isOpen={isLedgerOpen}
        onOpenChange={handleLedgerOpenChange}
        party={ledgerParty}
      />
    </>
  );
}
