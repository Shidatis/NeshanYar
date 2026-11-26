"use client";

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

type FormValues = {
  businessName: string;
  logoUrl: string | null;
  defaultVatRate: string;
};

type SettingsPayload = {
  businessName?: string | null;
  logoUrl?: string | null;
  defaultVatRate?: number | null;
};

type SettingsResponse = SettingsPayload | { data: SettingsPayload };

const EMPTY_VALUES: FormValues = {
  businessName: "",
  logoUrl: null,
  defaultVatRate: "",
};

const isSettingsPayload = (value: SettingsResponse): value is SettingsPayload =>
  !("data" in value);

const unwrapSettings = (value: SettingsResponse): SettingsPayload =>
  isSettingsPayload(value) ? value : value.data;

const toFormValues = (settings?: SettingsPayload | null): FormValues => ({
  businessName: settings?.businessName ?? "",
  logoUrl: settings?.logoUrl ?? null,
  defaultVatRate:
    settings?.defaultVatRate != null ? String(settings.defaultVatRate) : "",
});

export default function AccountingInvoiceSettingsModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
  });

  const { data } = useApiQuery<SettingsResponse>({
    url: GetApi.accountingInvoiceSettings.url,
    queryKey: GetApi.accountingInvoiceSettings.key,
    queryOptions: { enabled: isOpen },
  });

  useEffect(() => {
    if (!isOpen || !data) return;
    methods.reset(toFormValues(unwrapSettings(data)));
  }, [data, isOpen, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.updateAccountingInvoiceSettings,
    method: "PUT",
    successMessage: "تنظیمات فاکتور با موفقیت ذخیره شد",
    invalidateQueries: [GetApi.accountingInvoiceSettings.key],
    onSuccess: () => {
      setIsOpen(false);
      methods.reset(EMPTY_VALUES);
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) methods.reset(EMPTY_VALUES);
    setIsOpen(open);
  };

  const handleSubmit = (values: FormValues) => {
    const trimmedRate = values.defaultVatRate.trim();
    const rate = trimmedRate ? Number(trimmedRate) : null;
    mutate({
      businessName: values.businessName.trim() || null,
      logoUrl: values.logoUrl || null,
      defaultVatRate: rate != null && Number.isFinite(rate) ? rate : null,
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
        />
      </RForm>
    </ResponsiveModal>
  );
}
