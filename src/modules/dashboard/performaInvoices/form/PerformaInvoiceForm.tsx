"use client";
import { useForm } from "react-hook-form";
import Button from "st/components/Button";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import PerformaInvoiceItemsTable from "./PerformaInvoiceItemsTable";

const PerformaInvoiceForm = () => {
  const methods = useForm({ defaultValues: { items: [] } });

  const handleSubmit = () => {};

  return (
    <RForm
      methods={methods}
      onSubmit={handleSubmit}
      className="gap-16x px-16x mt-16x grid grid-cols-1 sm:grid-cols-2 md:mt-0"
    >
      <div className="flex justify-between sm:col-span-2 ">
        <div className="gap-2x flex flex-col">
          <h6 className="heading-b6">ایجاد پیش‌فاکتور</h6>
          <span className="body-base text-font-neutral">شرکت آریا</span>
        </div>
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
        />
      </ComboboxData>
      <RField
        name="saleOpName"
        label="نام فرصت فروش"
        Component={TextInput}
        validate={validators.required}
      />
      <RField
        name="date"
        Component={CustomDatePicker}
        label="تاریخ اعتبار پیش‌فاکتور"
      />
      <RField name="paymentTerm" label="شرایط پرداخت" Component={Combobox} />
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
        />
      </div>
      <RField
        name="description"
        label="توضیح کوتاه ( اختیاری )"
        placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
        Component={TextAreaInput}
        className="sm:col-span-2"
      />
    </RForm>
  );
};

export default PerformaInvoiceForm;
