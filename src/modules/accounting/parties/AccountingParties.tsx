"use client";

import { IconAdd, IconUsersGroupTwoRounded } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingPartiesFilters from "./AccountingPartiesFilters";
import AccountingPartiesKpis from "./AccountingPartiesKpis";
import AccountingPartiesTable from "./AccountingPartiesTable";
import AccountingPartyFormModal from "./AccountingPartyFormModal";
import AccountingPartyInitialBalanceModal from "./AccountingPartyInitialBalanceModal";
import AccountingPartyLedgerModal from "./AccountingPartyLedgerModal";
import type { AccountingParty } from "./parties.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

export default function AccountingParties() {
  const formRef = useModalRef();
  const ledgerRef = useModalRef();
  const openingBalanceRef = useModalRef();
  const canWrite = useAccountingWrite();

  const addButton = (
    <Button
      className="w-full sm:w-auto"
      iconLeft={<IconAdd />}
      onPress={() => formRef.current.open()}
      planLocked={!canWrite} planFeature="accounting"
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
        <AccountingPartiesTable
          onEdit={(party: AccountingParty) => formRef.current.open(party)}
          onSettle={(party: AccountingParty) => ledgerRef.current.open(party)}
          onOpeningBalance={(party: AccountingParty) =>
            openingBalanceRef.current.open({ id: party.id, name: party.name })
          }
        />
      </div>
      <AccountingPartyFormModal
        ref={formRef}
        onCreatedWithPriorBalance={(party) =>
          openingBalanceRef.current.open(party)
        }
      />
      <AccountingPartyInitialBalanceModal ref={openingBalanceRef} />
      <AccountingPartyLedgerModal ref={ledgerRef} />
    </>
  );
}
