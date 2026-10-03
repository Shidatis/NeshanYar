"use client";

import { IconArrowLeft, IconTrashBin } from "icons";
import { useParams } from "next/navigation";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi } from "st/constants/api";
import CustomerGeneralInfoCard from "./components/CustomerGeneralInfoCard";
import CustomerFinancialSummaryCard from "./components/CustomerFinancialSummaryCard";
import AddSaleChance from "./components/AddSaleChance";
import BoardDemo from "@/modules/dashboard/components/BoardDemo";
import Link from "next/link";
import { AllTab } from "st/constants/tabular";
import CustomerOrders from "./components/CustomerOrders";
import { CustomerDetailResponse, isCustomerDetail } from "./customer";

const CustomerDetail = () => {
  const { id } = useParams<{ id: string }>();
  const deleteCustomerRef = useModalRef();

  const { data } = useApiQuery<CustomerDetailResponse>({
    url: id ? GetApi.customer.url(id) : "",
    queryKey: id ? GetApi.customer.key(id) : ["customer"],
    queryOptions: { enabled: Boolean(id) },
  });

  const customer = data
    ? isCustomerDetail(data)
      ? data
      : data.data
    : undefined;
  const customerName = customer?.fullName || "—";
  const heading =
    customer?.type === "legal" ? `شرکت ${customerName}` : customerName;

  const openDeleteModal = () => deleteCustomerRef.current.open();

  return (
    <>
      <div className="px-16x gap-8x flex shadow-md sm:hidden">
        <Button
          color="error"
          variant="outlined"
          className="w-full"
          onPress={openDeleteModal}
        >
          حذف مشتری
        </Button>
        <AddSaleChance />
      </div>
      <div className="px-16x gap-32x flex flex-col">
        <Link href={AllTab.customers.link}>
          <Button
            color="ghost"
            iconLeft={<IconArrowLeft />}
            className="w-full sm:hidden"
          >
            بازگشت به لیست مشتریان
          </Button>
        </Link>

        <div className="gap-16x flex flex-col justify-between lg:flex-row">
          <div className="gap-8x flex flex-col">
            <h5 className="heading-b5">{heading}</h5>
            <p className="body-base">
              نمای کامل همه سفارشات، طرح‌ها، وام‌ها و تعاملات
            </p>
          </div>
          <div className="gap-16x hidden flex-wrap sm:flex">
            <Button
              color="error"
              variant="outlined"
              iconLeft={<IconTrashBin />}
              onPress={openDeleteModal}
            >
              حذف مشتری
            </Button>
            <AddSaleChance />
            <Link href={AllTab.customers.link}>
              <Button color="ghost" iconLeft={<IconArrowLeft />}>
                بازگشت به لیست مشتریان
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <RUnderlineTabs
        ariaLabel="بخش‌های مشتری"
        tabPanelClassName="p-16x"
        items={[
          {
            id: "profile",
            label: "مشخصات عمومی مشتری",
            render: (
              <div className="gap-16x grid grid-cols-1 items-start xl:grid-cols-2">
                <CustomerGeneralInfoCard customer={customer} />
                <CustomerFinancialSummaryCard finance={customer?.finance} />
              </div>
            ),
          },
          { id: "sales", label: "فرصت‌های فروش", render: <BoardDemo /> },
          { id: "orders", label: "سفارشات", render: <CustomerOrders /> },
          { id: "designVersion", label: "نسخه‌های طراحی‌ها" },
          { id: "loans", label: "وام‌ها" },
          { id: "fiscal", label: "مالی" },
        ]}
      />
      <ConfirmationModal
        ref={deleteCustomerRef}
        title={`شما در حال حذف مشتری ( ${customerName} ) هستید.`}
        description="در صورت تایید، تمام پروژه‌ها، اطلاعات و فرصت‌های فروش به طور کامل از بین رفته و قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید حذف"
        handleSubmit={() => {}}
      />
    </>
  );
};

export default CustomerDetail;
