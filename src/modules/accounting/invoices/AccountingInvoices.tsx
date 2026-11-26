"use client";

import {
  IconAdd,
  IconBill,
  IconBillCheck,
  IconSettings,
} from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import AccountingInvoiceSettingsModal from "./AccountingInvoiceSettingsModal";
import AccountingInvoicesFilters from "./AccountingInvoicesFilters";
import AccountingInvoicesKpis from "./AccountingInvoicesKpis";
import AccountingInvoicesTable from "./AccountingInvoicesTable";

export default function AccountingInvoices() {
  const router = useRouter();
  const settingsRef = useModalRef();

  const goSaleForm = () =>
    router.push(AllTab.accountingInvoiceSaleForm.link!);
  const goPurchaseForm = () =>
    router.push(AllTab.accountingInvoicePurchaseForm.link!);

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        <Button className="w-full" iconLeft={<IconAdd />} onPress={goSaleForm}>
          ایجاد فاکتور فروش
        </Button>
        <Button
          className="w-full"
          variant="outlined"
          color="primary"
          iconLeft={<IconAdd />}
          onPress={goPurchaseForm}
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
            >
              تنظیمات فاکتور
            </Button>
            <Button
              color="ghost"
              className="max-sm:border-border-subtle"
              iconLeft={<IconBill />}
              onPress={() => {}}
            >
              ثبت فاکتور ضایعات
            </Button>
            <Button
              className="hidden sm:flex"
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd />}
              onPress={goPurchaseForm}
            >
              ایجاد فاکتور خرید
            </Button>
            <Button
              className="hidden sm:flex"
              iconLeft={<IconAdd />}
              onPress={goSaleForm}
            >
              ایجاد فاکتور فروش
            </Button>
          </div>
        </header>
        <AccountingInvoicesKpis />
        <AccountingInvoicesFilters />
        <AccountingInvoicesTable />
      </div>
      <AccountingInvoiceSettingsModal ref={settingsRef} />
    </>
  );
}
