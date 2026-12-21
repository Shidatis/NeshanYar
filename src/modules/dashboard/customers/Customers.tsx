"use client";
import { useOpenOnNewParam } from "@/modules/dashboard/useOpenOnNewParam";
import dynamic from "next/dynamic";

import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import {
  IconAdd,
  // IconChatLine,
  IconExport,
  IconImport,
  IconUsersGroupTwoRounded,
} from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserProgress } from "st/store/user";
import CustomerKpis from "./CustomerKpis";
import CustomerFilters from "./CustomerFilters";
import CustomerTable from "./CustomerTable";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddCustomerModal = dynamic(
  () => import("@/components/modals/AddCustomerModal"),
  {
    ssr: false,
  },
);

const ImportCustomersModal = dynamic(
  () => import("@/components/modals/ImportCustomersModal"),
  {
    ssr: false,
  },
);
const ExportCustomersModal = dynamic(
  () => import("@/components/modals/ExportCustomersModal"),
  {
    ssr: false,
  },
);
const BulkSmsModal = dynamic(() => import("./BulkSmsModal"), {
  ssr: false,
});

const Customers = () => {
  const customerRef = useModalRef();
  const customerTutorialRef = useModalRef();
  const importRef = useModalRef();
  const exportRef = useModalRef();
  const bulkSmsRef = useModalRef();
  const { hasCustomer } = useUserProgress();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();

  const openAddCustomer = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasCustomer ? customerRef : customerTutorialRef).current.open();
  };
  useOpenOnNewParam(openAddCustomer, [customerRef, customerTutorialRef]);

  return (
    <>
      <div className="gap-8x p-16x  bg-surface-defaultWhite sticky top-0 z-50 flex shadow sm:hidden">
        <Button
          onPress={openAddCustomer}
          className="w-full"
          planLocked={!canWriteCrm} planFeature="crm"
        >
          افزودن مشتری جدید
        </Button>
        {/* <Button
          variant="outlined"
          color="primary"
          className="w-full"
          onPress={() => bulkSmsRef.current.open()}
        >
          ارسال پیامک گروهی
        </Button> */}
      </div>
      <div className="gap-16x p-16x grid min-w-0">
        <div className="gap-16x flex flex-col justify-between lg:flex-row xl:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconUsersGroupTwoRounded />
              <h5 className="heading-b5">مشتریان</h5>
            </div>
            <p className="body-base">
              مدیریت مشتریان، ارتباطات و اقدام بعدی هر پرونده.
            </p>
          </div>
          <div className="gap-8x sm:gap-16x grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
            <Button
              iconLeft={<IconImport className="shrink-0" />}
              color="ghost"
              className="max-sm:border-border-subtle"
              onPress={() => importRef.current.open()}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              بارگذاری اکسل
            </Button>
            <Button
              iconLeft={<IconExport className="shrink-0" />}
              color="ghost"
              className="max-sm:border-border-subtle max-sm:order-first"
              onPress={() => exportRef.current.open()}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              دانلود لیست مشتریان
            </Button>
            {/* <Button
              iconLeft={<IconChatLine className="shrink-0" color="" />}
              variant="outlined"
              className="hidden sm:block"
              onPress={() => bulkSmsRef.current.open()}
            >
              ارسال پیامک گروهی
            </Button> */}
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddCustomer}
              className="hidden sm:block"
              planLocked={!canWriteCrm} planFeature="crm"
            >
              افزودن مشتری جدید
            </Button>
          </div>
        </div>
        <CustomerKpis />
        <CustomerFilters />
        <CustomerTable />
      </div>
      <AddCustomerModal ref={customerRef} />
      <AddCustomerTutorialModal ref={customerTutorialRef} />
      <ImportCustomersModal ref={importRef} />
      <ExportCustomersModal ref={exportRef} />
      <BulkSmsModal ref={bulkSmsRef} />
    </>
  );
};

export default Customers;
