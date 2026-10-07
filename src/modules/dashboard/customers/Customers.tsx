"use client";

import AddCustomerModal from "@/components/modals/AddCustomerModal";
import {
  IconAdd,
  IconChatLine,
  IconExport,
  IconImport,
  IconUsersGroupTwoRounded,
} from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import CustomerKpis from "./CustomerKpis";
import CustomerFilters from "./CustomerFilters";
import CustomerTable from "./CustomerTable";

const Customers = () => {
  const customerRef = useModalRef();
  return (
    <>
      <div className="gap-8x p-16x  sticky top-0 z-10 flex bg-surface-defaultWhite shadow sm:hidden">
        <Button variant="outlined" className="w-full">
          ارسال پیامک گروهی
        </Button>
        <Button onPress={() => customerRef.current.open()} className="w-full">
          افزودن مشتری جدید
        </Button>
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
          <div className="gap-8x sm:gap-16x grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            <Button
              iconLeft={<IconImport className="shrink-0" />}
              color="ghost"
            >
              بارگذاری اکسل
            </Button>
            <Button
              iconLeft={<IconExport className="shrink-0" />}
              color="ghost"
            >
              دانلود لیست مشتریان
            </Button>
            <Button
              iconLeft={<IconChatLine className="shrink-0" color="" />}
              variant="outlined"
              className="hidden sm:block"
            >
              ارسال پیامک گروهی
            </Button>
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={() => customerRef.current.open()}
              className="hidden sm:block"
            >
              افزودن مشتری جدید
            </Button>
          </div>
        </div>
        <CustomerFilters />
        <CustomerKpis />
        <CustomerTable />
      </div>
      <AddCustomerModal ref={customerRef} />
    </>
  );
};

export default Customers;
