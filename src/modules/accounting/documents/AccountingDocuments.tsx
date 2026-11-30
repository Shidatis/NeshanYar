"use client";

import { IconDocuments } from "icons";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingDocumentsFilters from "./AccountingDocumentsFilters";
import AccountingDocumentsKpis from "./AccountingDocumentsKpis";
import AccountingDocumentsTable from "./AccountingDocumentsTable";
import AccountingJournalDetailModal from "./AccountingJournalDetailModal";

export default function AccountingDocuments() {
  const detailRef = useModalRef();

  return (
    <>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex items-center justify-between">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconDocuments aria-hidden="true" />
              {AllTab.accountingDocuments.label}
            </h1>
            <p className="body-base">
              مشاهده و بررسی ثبت‌های مالی حاصل از خرید، فروش، دریافت، پرداخت و
              گردش انبار.
            </p>
          </div>
        </header>
        <AccountingDocumentsKpis />
        <AccountingDocumentsFilters />
        <AccountingDocumentsTable
          onView={(document) => detailRef.current.open(document)}
        />
      </div>
      <AccountingJournalDetailModal ref={detailRef} />
    </>
  );
}
