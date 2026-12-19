"use client";

import { IconAdd, IconBill, IconBillCheck, IconSettings } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingInvoiceCancelModal from "./AccountingInvoiceCancelModal";
import AccountingInvoiceCreditModal from "./AccountingInvoiceCreditModal";
import AccountingInvoiceDetailsModal from "./AccountingInvoiceDetailsModal";
import AccountingInvoiceReturnModal from "./AccountingInvoiceReturnModal";
import AccountingInvoiceFormModal from "./form/AccountingInvoiceFormModal";
import AccountingWasteInvoiceModal from "./form/AccountingWasteInvoiceModal";
import AccountingInvoiceSettingsModal from "./AccountingInvoiceSettingsModal";
import AccountingInvoicesFilters from "./AccountingInvoicesFilters";
import AccountingInvoicesKpis from "./AccountingInvoicesKpis";
import AccountingInvoicesTable from "./AccountingInvoicesTable";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

export default function AccountingInvoices() {
  const settingsRef = useModalRef();
  const detailsRef = useModalRef();
  const returnRef = useModalRef();
  const cancelRef = useModalRef();
  const saleInvoiceRef = useModalRef();
  const purchaseInvoiceRef = useModalRef();
  const wasteInvoiceRef = useModalRef();
  const creditRef = useModalRef();
  const canWrite = useAccountingWrite();

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        <Button
          className="w-full"
          iconLeft={<IconAdd />}
          onPress={() => saleInvoiceRef.current?.open()}
          planLocked={!canWrite} planFeature="accounting"
        >
          ایجاد فاکتور فروش
        </Button>
        <Button
          className="w-full"
          variant="outlined"
          color="primary"
          iconLeft={<IconAdd />}
          onPress={() => purchaseInvoiceRef.current?.open()}
          planLocked={!canWrite} planFeature="accounting"
        >
          ایجاد فاکتور خرید
        </Button>
      </div>
      <div className="gap-16x p-16x text-font-default grid min-w-0 md:p-0">
        <header className="gap-16x flex flex-col justify-between lg:flex-row lg:items-center">
          <div className="gap-8x flex flex-col">
            <h1 className="heading-b5 gap-8x flex items-center">
              <IconBillCheck aria-hidden="true" />
              {AllTab.accountingInvoices.label}
            </h1>
            <p className="body-base">
              مدیریت، ایجاد و ویرایش فاکتورهای خرید و فروش
            </p>
          </div>
          <div className="gap-8x sm:gap-16x grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            <Button
              color="ghost"
              className="max-sm:border-border-subtle"
              iconLeft={<IconSettings />}
              onPress={() => settingsRef.current.open()}
              planLocked={!canWrite} planFeature="accounting"
            >
              تنظیمات فاکتور
            </Button>
            <Button
              color="ghost"
              className="max-sm:border-border-subtle"
              iconLeft={<IconBill />}
              onPress={() => wasteInvoiceRef.current.open()}
              planLocked={!canWrite} planFeature="accounting"
            >
              ثبت فاکتور ضایعات
            </Button>
            <Button
              className="hidden sm:flex"
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd />}
              onPress={() => purchaseInvoiceRef.current?.open()}
              planLocked={!canWrite} planFeature="accounting"
            >
              ایجاد فاکتور خرید
            </Button>
            <Button
              className="hidden sm:flex"
              iconLeft={<IconAdd />}
              onPress={() => saleInvoiceRef.current?.open()}
              planLocked={!canWrite} planFeature="accounting"
            >
              ایجاد فاکتور فروش
            </Button>
          </div>
        </header>
        <AccountingInvoicesKpis
          onBuyCredit={() => creditRef.current.open()}
        />
        <AccountingInvoicesFilters />
        <AccountingInvoicesTable
          onDetails={(invoice) => detailsRef.current.open(invoice)}
          onEdit={(invoice) => {
            if (invoice.type === "purchase") {
              purchaseInvoiceRef.current?.open(invoice);
              return;
            }
            if (invoice.type === "waste") {
              wasteInvoiceRef.current?.open(invoice);
              return;
            }
            if (invoice.type === "sale") {
              saleInvoiceRef.current?.open(invoice);
            }
          }}
          onReturn={(invoice) => returnRef.current.open(invoice)}
          onCancel={(invoice) => cancelRef.current.open(invoice)}
        />
      </div>
      <AccountingInvoiceSettingsModal ref={settingsRef} />
      <AccountingInvoiceDetailsModal
        ref={detailsRef}
        onReturn={(invoice) => returnRef.current.open(invoice)}
      />
      <AccountingInvoiceReturnModal ref={returnRef} />
      <AccountingInvoiceCancelModal ref={cancelRef} />
      <AccountingInvoiceFormModal ref={saleInvoiceRef} type="sale" />
      <AccountingInvoiceFormModal ref={purchaseInvoiceRef} type="purchase" />
      <AccountingWasteInvoiceModal ref={wasteInvoiceRef} />
      <AccountingInvoiceCreditModal ref={creditRef} />
    </>
  );
}
