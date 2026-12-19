"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { p2e } from "st/utils/parser";
import type { UpdateChequeSettingsBody } from "./cheques.types";

type FormValues = {
  defaultIssuedBounceFee: string;
};

const EMPTY_VALUES: FormValues = {
  defaultIssuedBounceFee: "0",
};

const asRecord = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const readFee = (value: unknown): string => {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string" && value.trim()) {
    const fee = Number(p2e(value.trim()).replace(/,/g, ""));
    if (Number.isFinite(fee)) return String(fee);
  }
  return "";
};

const toFormValues = (response: unknown): FormValues => {
  const root = asRecord(response);
  const nested = asRecord(root?.data);
  const source = nested ?? root;
  const fee =
    readFee(source?.defaultIssuedBounceFee) ||
    readFee(root?.defaultIssuedBounceFee);
  return {
    defaultIssuedBounceFee: fee || "0",
  };
};

export default function AccountingFundChequeSettingsModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });

  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const { data, isLoading } = useApiQuery({
    url: GetApi.accountingChequeSettings.url,
    queryKey: GetApi.accountingChequeSettings.key,
    queryOptions: { enabled: isOpen },
  });

  useEffect(() => {
    if (!isOpen || !data) return;
    methods.reset(toFormValues(data));
  }, [data, isOpen, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.updateAccountingChequeSettings,
    method: "PUT",
    successMessage: "تنظیمات چک با موفقیت ذخیره شد",
    invalidateQueries: [GetApi.accountingChequeSettings.key],
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    const fee = Number(
      p2e(values.defaultIssuedBounceFee.trim()).replace(/,/g, ""),
    );
    if (!Number.isFinite(fee)) return;

    const body: UpdateChequeSettingsBody = {
      defaultIssuedBounceFee: fee,
    };

    mutate(body);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[500px]"
      modalName="accounting-fund-cheque-settings"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تنظیمات کارمزد چک"
          description="مقدار کارمزد چک را می‌توانید از این بخش مدیریت کنید."
          onOpenChange={handleOpenChange}
        />

        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <>
            <div className="gap-16x flex flex-col">
              <div className="gap-8x flex flex-col">
                <RField
                  name="defaultIssuedBounceFee"
                  label="مبلغ"
                  placeholder="0"
                  Component={TextInput}
                  number
                  validate={validators.required}
                  Left={
                    <span className="text-font-neutral body-base ps-4x">
                      ریال
                    </span>
                  }
                />
                <RFieldRialTomanHint name="defaultIssuedBounceFee" />
              </div>
              <p className="body-base text-font-accent">
                این مبلغ پیش‌فرض است؛ هنگام برگشت چک می‌توان آن را تغییر داد.
                ذخیره تنظیمات به‌تنهایی گردش مالی ایجاد نمی‌کند.
              </p>
            </div>

            <ModalFooter
              onOpenChange={handleOpenChange}
              cancelButtonText="بازگشت"
              submitButtonText="ذخیره تنظیمات"
              isPending={isPending}
              planLocked={!canWrite} planFeature="accounting"
          />
          </>
        )}
      </RForm>
    </ResponsiveModal>
  );
}
