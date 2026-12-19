"use client";

import { IconTrashBin } from "icons";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import BoardDemo from "@/modules/dashboard/components/BoardDemo";
import SalesOpActionsList from "@/modules/dashboard/opportunity/details/followUps/SalesOpActionsList";
import BackButton from "st/components/BackButton";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import RUnderlineTabs from "st/components/Tab/RUnderlineTabs";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import AddSaleChance from "./components/AddSaleChance";
import CustomerFinancialSummaryCard from "./components/CustomerFinancialSummaryCard";
import CustomerGeneralInfoCard from "./components/CustomerGeneralInfoCard";
import CustomerOrders from "./components/CustomerOrders";
import DesignVersions from "./components/DesignVersions";
import { CustomerDetailResponse, isCustomerDetail } from "./customer";
import CustomerLoans from "./components/CustomerLoans";
import { ListContainer } from "st/components/ListContainer";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const CustomerDetail = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const deleteCustomerRef = useModalRef();
  const tab = searchParams.get("tab") ?? "profile";
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();

  const { data } = useApiQuery<CustomerDetailResponse>({
    url: id ? GetApi.customer.url(id) : "",
    queryKey: id ? GetApi.customer.key(id) : ["customer"],
    queryOptions: { enabled: Boolean(id) },
    onError: () => {
      setTimeout(() => router.push(AllTab.customers.link), 1500);
    },
  });

  const customer = data
    ? isCustomerDetail(data)
      ? data
      : data.data
    : undefined;
  const customerName = customer?.fullName || "—";
  const heading =
    customer?.type === "legal" ? `شرکت ${customerName}` : customerName;
  const { mutate: deleteCustomer, isPending: isDeleting } = useApiMutation({
    url: SendApi.customerEd(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.customers.key,
      GetApi.customersSummary.key,
      GetApi.salesOp.key,
      GetApi.salesOpSummary.key,
    ],
    onSuccess: () => {
      deleteCustomerRef.current.close();
      router.push(AllTab.customers.link);
    },
    successMessage: "حذف با موفقیت انجام گرفت",
  });

  const openDeleteModal = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    deleteCustomerRef.current.open();
  };

  const handleConfirmDelete = () => {
    if (!id) return;
    deleteCustomer(undefined, SendApi.customerEd(id));
  };

  return (
    <>
      <div className="p-16x gap-8x bg-surface-defaultWhite sticky top-0 z-50 flex shadow-sm sm:hidden">
        <Button
          color="error"
          variant="outlined"
          className="w-full"
          onPress={openDeleteModal}
          planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!id)}
        >
          حذف مشتری
        </Button>
        <AddSaleChance customerId={id} customerName={customer?.fullName} />
      </div>
      <div className="px-16x gap-32x mb-16x mt-8x flex flex-col  sm:mb-0">
        <BackButton
          fallbackHref={AllTab.customers.link}
          className="w-full sm:hidden"
        />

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
              planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!id)}
            >
              حذف مشتری
            </Button>
            <AddSaleChance customerId={id} customerName={customer?.fullName} />
            <BackButton fallbackHref={AllTab.customers.link} />
          </div>
        </div>
      </div>
      <RUnderlineTabs
        ariaLabel="بخش‌های مشتری"
        value={tab}
        onSelectChange={(key) =>
          router.replace(`?tab=${String(key)}`, { scroll: false })
        }
        tabPanelClassName="p-16x"
        className="mt-8x"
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
          {
            id: "sales",
            label: "فرصت‌های فروش",
            render: <BoardDemo showLostButton customerId={id} />,
          },
          { id: "orders", label: "سفارشات", render: <CustomerOrders /> },
          {
            id: "designVersion",
            label: "نسخه‌های طراحی‌ها",
            render: <DesignVersions customerId={id} />,
          },
          {
            id: "loans",
            label: "وام‌ها",
            render: (
              <ListContainer
                url={GetApi.loans.url}
                queryKey={GetApi.loans.key}
                params={{ customerId: id }}
              >
                <CustomerLoans />
              </ListContainer>
            ),
          },
          {
            id: "followups",
            label: "اقدامات",
            render: id ? <SalesOpActionsList customerId={id} /> : null,
          },
          { id: "fiscal", label: "مالی" },
        ]}
      />
      <ConfirmationModal
        ref={deleteCustomerRef}
        title={`شما در حال حذف مشتری ( ${customerName} ) هستید.`}
        description="در صورت تایید، تمام پروژه‌ها، اطلاعات و فرصت‌های فروش به طور کامل از بین رفته و قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
};

export default CustomerDetail;
