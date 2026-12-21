"use client";

import { IconAdd, IconTarget } from "icons";
import Button from "st/components/Button";
import PerformaInvoicesKpis from "./PerformaInvoicesKpis";
import PerformaInvoicesFilter from "./PerformaInvoicesFilter";
import PerformaInvoicesTable from "./PerformaInvoicesTable";
import { useRouter } from "next/navigation";
import { AllTab } from "st/constants/tabular";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const PerformaInvoices = () => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");

  return (
    <>
      <div className="p-16x shadow-sm sm:hidden">
        <Button
          iconLeft={<IconAdd />}
          className="w-full"
          onPress={() => router.push(AllTab.performaInvoicesForm.link)}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          ایجاد پیش‌فاکتور جدید
        </Button>
      </div>
      <div className="gap-16x px-16x pt-16x flex flex-col justify-between md:pt-0 lg:flex-row">
        <div className="gap-8x flex flex-col">
          <div className="gap-8x flex items-center">
            <IconTarget />
            <h5 className="heading-b5">پیش‌فاکتورها</h5>
          </div>
          <p className="body-base">
            مدیریت، ارسال و پیگیری پیش‌فاکتورهای مرتبط با مشتریان و فرصت‌های
            فروش.
          </p>
        </div>
        <Button
          iconLeft={<IconAdd />}
          className="hidden sm:block"
          onPress={() => router.push(AllTab.performaInvoicesForm.link)}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          ایجاد پیش‌فاکتور جدید
        </Button>
      </div>
      <PerformaInvoicesKpis />
      <PerformaInvoicesFilter />
      <PerformaInvoicesTable />
    </>
  );
};

export default PerformaInvoices;
