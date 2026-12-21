"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FileInput from "st/components/Form/FileUpload/FileInput";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { p2e } from "st/utils/parser";

type FormValues = {
  businessName: string;
  logoUrl: string | null;
  defaultVatRate: string;
};

const EMPTY_VALUES: FormValues = {
  businessName: "",
  logoUrl: null,
  defaultVatRate: "",
};

const textValue = (value: unknown) =>
  typeof value === "string" ? value : "";

const asRecord = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const readRate = (value: unknown): string => {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string" && value.trim()) {
    const rate = Number(p2e(value.trim()).replace(/,/g, ""));
    if (Number.isFinite(rate)) return String(rate);
  }
  const record = asRecord(value);
  if (!record) return "";
  return readRate(record.value ?? record.rate ?? record.defaultVatRate);
};

const toFormValues = (response: unknown): FormValues => {
  const root = asRecord(response);
  const nested = asRecord(root?.data);
  const source = nested ?? root;
  return {
    businessName: textValue(
      source?.invoiceDisplayName ?? root?.invoiceDisplayName,
    ),
    logoUrl:
      textValue(source?.invoiceLogoUrl ?? root?.invoiceLogoUrl) || null,
    defaultVatRate:
      readRate(source?.defaultVatRate) || readRate(root?.defaultVatRate),
  };
};

export default function AccountingInvoiceSettingsModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const { data } = useApiQuery({
    url: GetApi.accountingInvoiceSettings.url,
    queryKey: GetApi.accountingInvoiceSettings.key,
    queryOptions: { enabled: isOpen },
  });

  useEffect(() => {
    if (!isOpen || !data) return;
    methods.reset(toFormValues(data));
  }, [data, isOpen, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.updateAccountingInvoiceSettings,
    method: "PUT",
    successMessage: "تنظیمات فاکتور با موفقیت ذخیره شد",
    invalidateQueries: [GetApi.accountingInvoiceSettings.key],
    onSuccess: () => {
      setIsOpen(false);
    },
  });

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  const handleSubmit = (values: FormValues) => {
    const rate = Number(p2e(values.defaultVatRate.trim()).replace(/,/g, ""));
    mutate({
      invoiceDisplayName: values.businessName.trim(),
      invoiceLogoUrl: values.logoUrl || "",
      defaultVatRate: Number.isFinite(rate) ? rate : 0,
    });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="w-[600px]"
      modalName="accounting-invoice-settings"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تنظیمات ارسال فاکتور"
          description="این اطلاعات فقط برای فاکتورهای جدید همین میزکار استفاده می‌شود."
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x flex flex-col">
          <RField
            name="businessName"
            label="نام کسب‌و‌کار روی فاکتور"
            Component={TextInput}
            placeholder="tabloyar"
          />
          <RField
            name="logoUrl"
            label="انتخاب لوگوی جدید"
            Component={FileInput}
            buttonText="بارگذاری فایل"
            placeholder="فایل مورد نظر خود را بارگذاری کنید."
            restType="profile"
            slug="/upload/image"
            acceptedFileTypes={["image/png", "image/jpeg"]}
            dividerAxis="vertical"
            description="PNG یا JPG، حداکثر یک مگابایت؛ بهتر است ابعاد تصویر کوچک و حاشیه‌های اضافی حذف شده باشد."
          />
          <RField
            name="defaultVatRate"
            label="نرخ پیش‌فرض مالیات بر ارزش افزوده (درصد)"
            Component={TextInput}
            placeholder="درصد را وارد کنید"
            number
            hasSeparator={false}
            Left={<span className="text-font-neutral body-base ps-4x">%</span>}
            description="برای فاکتورهای جدید اعمال می‌شود. مبالغ و نرخ فاکتورهای ثبت‌شده تغییر نمی‌کنند."
            descriptionClassName="text-font-neutral!"
            hasSub
          />
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ذخیره تنظیمات"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
