"use client";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import AddCustomerModal from "@/components/modals/AddCustomerModal";
import {
  unwrapSalesOpList,
  type SalesOpListResponse,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { IconAdd, IconUser } from "icons";
import { useForm, useWatch } from "react-hook-form";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import { useModalRef } from "st/hooks/ModalRef";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import PerformaInvoiceItemsTable from "./PerformaInvoiceItemsTable";
import { useUserStore } from "st/store/user";
import BackButton from "st/components/BackButton";
import { AllTab } from "st/constants/tabular";

const AddSaleChanceModal = dynamic(
  () => import("@/components/modals/AddSaleChanceModal"),
  {
    ssr: false,
  },
);
const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
);

type PerformaInvoiceFormValues = {
  customer: ComboOption | null;
  saleOp: ComboOption | null;
  items: unknown[];
};

const toSalesOpOptions = (response?: SalesOpListResponse): ComboOption[] =>
  (unwrapSalesOpList(response)?.columns ?? []).flatMap((column) =>
    (column.items ?? []).map((item) => ({
      ...item,
      id: item.id,
      label: item.title,
    })),
  );

const prefillFromUrl = (params: URLSearchParams): PerformaInvoiceFormValues => {
  const customerId = params.get("customerId");
  const opportunityId = params.get("opportunityId");
  return {
    customer: customerId
      ? { id: customerId, label: params.get("customerName") ?? "" }
      : null,
    saleOp: opportunityId
      ? { id: opportunityId, label: params.get("opportunityTitle") ?? "" }
      : null,
    items: [],
  };
};

const PerformaInvoiceForm = () => {
  const searchParams = useSearchParams();
  const methods = useForm<PerformaInvoiceFormValues>({
    defaultValues: prefillFromUrl(searchParams),
  });
  const workspaceName = useUserStore(
    (state) => state.user?.activeWorkspace?.name ?? "",
  );
  const addCustomerRef = useModalRef();
  const addSaleOpRef = useModalRef();
  const customer = useWatch({ control: methods.control, name: "customer" });
  const customerId = customer?.id != null ? String(customer.id) : "";
  const handleSubmit = () => {};

  return (
    <>
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-16x px-16x mt-16x grid grid-cols-1 sm:grid-cols-2 md:mt-0"
      >
        <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
          <Button type="submit" className="w-full">
            افزودن پیش‌فاکتور
          </Button>
        </div>
        <div className="flex justify-between sm:col-span-2 ">
          <div className="gap-2x flex flex-col">
            <h6 className="heading-b6">ایجاد پیش‌فاکتور</h6>
            <span className="body-base text-font-neutral">{workspaceName}</span>
          </div>
          <BackButton fallbackHref={AllTab.performaInvoices.link} />
        </div>
        <ComboboxData
          url={GetApi.customers.url}
          queryKey={GetApi.customers.key}
          datakey="data.items"
          label="fullName"
          hasPagination
        >
          <RField
            name="customer"
            Component={Combobox}
            label="انتخاب مشتری"
            placeholder="مشتری را انتخاب کنید"
            validate={validators.required}
            canSearch
            emptyAction={{
              title: "مشتری پیدا نشد!",
              description: "برای افزودن مشتری، روی دکمه زیر کلیک کنید.",
              actionLabel: "افزودن مشتری",
              icon: <IconUser />,
              onAction: () => addCustomerRef.current.open(),
            }}
            onChange={() => methods.setValue("saleOp", null)}
            size="sm"
          />
        </ComboboxData>
        <ComboboxData
          url={GetApi.salesOp.url}
          queryKey={[...GetApi.salesOp.key, "performa-invoice-options"]}
          params={{ customerId }}
          fetchFirst={!!customerId}
          transformData={toSalesOpOptions}
        >
          <RField
            name="saleOp"
            Component={Combobox}
            label="فرصت فروش"
            placeholder={
              customerId
                ? "فرصت فروش را انتخاب کنید"
                : "ابتدا مشتری را انتخاب کنید"
            }
            validate={validators.required}
            isDisabled={!customerId}
            canSearch
            emptyAction={{
              title: "فرصت فروشی پیدا نشد!",
              description: "برای افزودن فرصت فروش، روی دکمه زیر کلیک کنید.",
              actionLabel: "افزودن فرصت فروش",
              icon: <IconAdd />,
              onAction: () => addSaleOpRef.current.open(),
            }}
            size="sm"
          />
        </ComboboxData>
        <RField
          name="date"
          Component={CustomDatePicker}
          label="تاریخ اعتبار پیش‌فاکتور"
          size="sm"
        />
        <ComboboxData
          url={GetApi.proformaPaymentTerms.url}
          queryKey={GetApi.proformaPaymentTerms.key}
          datakey="data.items"
          id="key"
        >
          <RField
            name="paymentTerm"
            label="شرایط پرداخت"
            Component={Combobox}
            size="sm"
          />
        </ComboboxData>
        <div className="gap-12x flex flex-col sm:col-span-2  ">
          <h6 className="heading-6">اقلام پیش‌فاکتور</h6>
          <PerformaInvoiceItemsTable
            pricingButton={
              <Button color="secondary" className="w-full sm:w-auto">
                قیمت‌گذاری محصول
              </Button>
            }
          />
        </div>
        <div className="gap-16x flex flex-col sm:col-span-2">
          <div className="border-border-subtle bg-surface-default rounded-8r border">
            <div className="p-8x flex justify-between">
              <span className="text-font-neutral heading-6">جمع اقلام</span>
              <span className="body-base">0 تومان</span>
            </div>
            <div className="p-8x flex justify-between">
              <span className="text-font-neutral heading-6">تخفیف</span>
              <span className="body-base">0 تومان</span>
            </div>
            <div className="p-8x border-border-default flex justify-between border-t border-dashed">
              <span className="text-font-neutral heading-b6">مبلغ نهایی</span>
              <span className="body-base">0 تومان</span>
            </div>
          </div>
          <RField
            name="discount"
            label="تخفیف"
            placeholder="در صورت نیاز می‌توانید از این بخش درصد تخفیف برای فاکتور اعمال کنید."
            Component={TextInput}
            size="sm"
          />
        </div>
        <RField
          name="description"
          label="توضیح کوتاه ( اختیاری )"
          placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
          Component={TextAreaInput}
          className="mb-8x sm:col-span-2 sm:mb-0"
        />
        <div className="col-span-2 hidden justify-end sm:flex ">
          <Button type="submit">افزودن پیش‌فاکتور</Button>
        </div>
      </RForm>
      <AddCustomerModal ref={addCustomerRef} />
      <AddSaleChanceModal
        ref={addSaleOpRef}
        customerId={customerId}
        customerName={customer?.label}
      />
    </>
  );
};

export default PerformaInvoiceForm;
