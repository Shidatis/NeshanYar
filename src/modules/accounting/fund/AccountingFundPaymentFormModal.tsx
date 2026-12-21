"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import { IconAdd, IconClose } from "icons";
import { useEffect, useRef } from "react";
import {
  useFieldArray,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import Button from "st/components/Button";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { toYmd } from "st/components/Form/DatePicker/datePickerTime";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxById from "st/components/Form/Combobox/ComboboxById";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { useBreakpoint } from "st/components/Table/hook/tableHook";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  FUND_ACCOUNT_TYPE_OPTIONS,
  type FundAccountType,
} from "./fund.types";
import {
  PAYMENT_TYPE_OPTIONS,
  paymentPurposeOptions,
  type CreatePaymentBody,
  type PaymentPurpose,
  type PaymentType,
} from "./payments.types";

type LineValues = {
  method: string | null;
  treasuryAccount: ComboOption | null;
  amount: string;
};

type FormValues = {
  type: string | null;
  date: string;
  amount: string;
  purpose: string | null;
  party: ComboOption | null;
  lines: LineValues[];
};

const EMPTY_LINE: LineValues = {
  method: null,
  treasuryAccount: null,
  amount: "",
};

const EMPTY_VALUES: FormValues = {
  type: "receipt",
  date: "",
  amount: "",
  purpose: null,
  party: null,
  lines: [{ ...EMPTY_LINE }],
};

const toNumber = (value: string) => {
  const n = Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : null;
};

const formatAmount = (value: number) => `${formatNumber(value, "en")} ریال`;

export default function AccountingFundPaymentFormModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: "lines",
  });
  const breakpoint = useBreakpoint();
  const isNarrow = breakpoint === "xs" || breakpoint === "sm";

  const { isOpen, close } = useModalController({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });

  const selectedType = useWatch({ control: methods.control, name: "type" });
  const selectedPurpose = useWatch({
    control: methods.control,
    name: "purpose",
  });
  const documentAmount = useWatch({ control: methods.control, name: "amount" });
  const lines = useWatch({ control: methods.control, name: "lines" });

  const purposeOptions = paymentPurposeOptions(selectedType);

  useEffect(() => {
    if (!isOpen) return;
    if (!selectedPurpose) return;
    const stillValid = purposeOptions.some(
      (option) => option.id === selectedPurpose,
    );
    if (!stillValid) methods.setValue("purpose", null);
  }, [isOpen, selectedPurpose, purposeOptions, methods]);

  const { mutate, isPending } = useApiMutation({
    url: SendApi.createAccountingPayment,
    method: "POST",
    successMessage: "سند با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingPayments.key,
      GetApi.accountingFundAccounts.key,
      GetApi.accountingFundSummary.key,
    ],
    onSuccess: () => {
      close();
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (
      !values.type ||
      !values.purpose ||
      !values.date ||
      !values.party?.id
    ) {
      return;
    }

    const amount = toNumber(values.amount);
    if (amount == null || amount <= 0) return;

    const linesBody: CreatePaymentBody["lines"] = [];
    for (const line of values.lines) {
      if (!line.treasuryAccount?.id) return;
      const lineAmount = toNumber(line.amount);
      if (lineAmount == null || lineAmount <= 0) return;
      linesBody.push({
        treasuryAccountId: String(line.treasuryAccount.id),
        amount: lineAmount,
      });
    }

    if (linesBody.length === 0) return;

    const linesTotal = linesBody.reduce((sum, line) => sum + line.amount, 0);
    if (linesTotal !== amount) {
      methods.setError("amount", {
        type: "validate",
        message: `جمع اقلام (${formatAmount(linesTotal)}) باید برابر مبلغ سند باشد`,
      });
      return;
    }

    const body: CreatePaymentBody = {
      type: values.type as PaymentType,
      purpose: values.purpose as PaymentPurpose,
      date: values.date,
      amount,
      partyId: String(values.party.id),
      lines: linesBody,
    };

    mutate(body);
  };

  const linesTotal =
    lines?.reduce((sum, line) => sum + (toNumber(line.amount) ?? 0), 0) ?? 0;

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[960px]"
      modalName="accounting-fund-payment-form"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="ثبت دریافت یا پرداخت"
          onOpenChange={handleOpenChange}
        />

        <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
          <RField
            name="type"
            label="نوع عملیات"
            Component={ComboboxById}
            items={[...PAYMENT_TYPE_OPTIONS]}
            placeholder="نوع عملیات را انتخاب کنید"
            hasClear={false}
            validate={validators.required}
            portal
          />
          <RField
            name="date"
            label="تاریخ عملیات"
            placeholder="تاریخ را انتخاب کنید"
            Component={CustomDatePicker}
            maxDate={toYmd(new Date())}
            validate={validators.required}
            hasClear
            portal
          />
          <div className="gap-8x flex flex-col">
            <RField
              name="amount"
              label="مبلغ"
              placeholder="مبلغ سند را وارد کنید"
              Component={TextInput}
              number
              validate={validators.required}
              Left={
                <span className="text-font-neutral body-base ps-4x">ریال</span>
              }
            />
            <RFieldRialTomanHint name="amount" />
          </div>
          <RField
            name="purpose"
            label="بابت پرداخت"
            Component={ComboboxById}
            items={purposeOptions}
            placeholder="بابت را انتخاب کنید"
            hasClear={false}
            validate={validators.required}
            portal
          />
          <div className="sm:col-span-2">
            <ComboboxData
              url={GetApi.accountingParties.url}
              queryKey={[...GetApi.accountingParties.key, "payment-party"]}
              datakey="data.items"
              id="id"
              label="name"
              hasPagination
            >
              <RField
                name="party"
                label="شخص"
                Component={Combobox}
                placeholder="نام یا شماره تماس شخص را وارد کنید"
                canSearch
                portal
                validate={validators.required}
              />
            </ComboboxData>
          </div>
        </div>

        <div className="gap-16x flex flex-col">
          <div className="gap-8x flex flex-col sm:flex-row sm:items-start sm:justify-between">
            <div className="gap-4x flex flex-col">
              <h6 className="heading-b6 text-font-default">اقلام پرداخت</h6>
              <p className="body-base text-font-neutral">
                مبلغ سند را بین روش‌های تسویه تقسیم کنید.
              </p>
            </div>
            <Button
              className="w-full sm:w-auto"
              iconLeft={<IconAdd />}
              onPress={() => append({ ...EMPTY_LINE })}
            >
              افزودن ردیف
            </Button>
          </div>

          {isNarrow ? (
            <div className="gap-12x flex flex-col">
              {fields.map((field, index) => (
                <PaymentLineCard
                  key={field.id}
                  index={index}
                  canRemove={fields.length > 1}
                  onRemove={() => remove(index)}
                />
              ))}
            </div>
          ) : (
            <div className="border-border-subtle bg-surface-defaultWhite rounded-12r overflow-hidden border">
              <table dir="rtl" className="w-full">
                <thead>
                  <tr className="bg-surface-brandSubtle border-border-subtle border-b">
                    {["روش تسویه", "حساب", "مبلغ", "عملیات"].map((title) => (
                      <th
                        key={title}
                        className="heading-6 text-font-default p-12x text-right font-medium"
                      >
                        {title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => (
                    <PaymentLineRow
                      key={field.id}
                      index={index}
                      canRemove={fields.length > 1}
                      onRemove={() => remove(index)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="bg-surface-default rounded-8r gap-8x p-12x flex flex-wrap items-center justify-between">
            <span className="body-base text-font-neutral">جمع اقلام:</span>
            <span className="body-base text-font-brand">
              {formatAmount(linesTotal)}
            </span>
            {documentAmount ? (
              <span className="body-base text-font-neutral w-full sm:w-auto">
                مبلغ سند:{" "}
                <span className="text-font-brand">
                  {formatAmount(toNumber(documentAmount) ?? 0)}
                </span>
              </span>
            ) : null}
          </div>
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت سند"
          isPending={isPending}
          actionsEnd
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}

function useClearAccountOnMethodChange(index: number, method?: string | null) {
  const methods = useFormContext<FormValues>();
  const previousMethodRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const previous = previousMethodRef.current;
    previousMethodRef.current = method;
    if (previous === undefined || previous === method) return;
    methods.setValue(`lines.${index}.treasuryAccount`, null);
  }, [index, method, methods]);
}

function PaymentAccountField({
  index,
  method,
  label,
}: {
  index: number;
  method?: string | null;
  label?: string;
}) {
  if (!method) {
    return (
      <RField
        name={`lines.${index}.treasuryAccount`}
        label={label}
        Component={Combobox}
        placeholder="ابتدا روش تسویه را انتخاب کنید"
        items={[]}
        canSearch
        portal
        isDisabled
        validate={validators.required}
      />
    );
  }

  return (
    <ComboboxData
      url={GetApi.accountingFundAccounts.url}
      queryKey={[
        ...GetApi.accountingFundAccounts.key,
        "payment-line",
        method,
      ]}
      datakey="data.items"
      id="id"
      label="name"
      hasPagination
      params={{ type: method as FundAccountType }}
      fetchFirst
    >
      <RField
        name={`lines.${index}.treasuryAccount`}
        label={label}
        Component={Combobox}
        placeholder="حساب را انتخاب کنید"
        canSearch
        portal
        validate={validators.required}
      />
    </ComboboxData>
  );
}

function PaymentLineRow({
  index,
  canRemove,
  onRemove,
}: {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const method = useWatch<FormValues, `lines.${number}.method`>({
    name: `lines.${index}.method`,
  });
  useClearAccountOnMethodChange(index, method);

  return (
    <tr className="border-border-subtle border-b last:border-b-0">
      <td className="p-12x align-top">
        <RField
          name={`lines.${index}.method`}
          Component={ComboboxById}
          items={[...FUND_ACCOUNT_TYPE_OPTIONS]}
          placeholder="روش تسویه"
          hasClear
          validate={validators.required}
          portal
        />
      </td>
      <td className="p-12x align-top">
        <PaymentAccountField index={index} method={method} />
      </td>
      <td className="p-12x align-top">
        <RField
          name={`lines.${index}.amount`}
          Component={TextInput}
          placeholder="مبلغ"
          number
          validate={validators.required}
          Left={
            <span className="text-font-neutral body-base ps-4x">ریال</span>
          }
        />
      </td>
      <td className="p-12x align-top">
        <Button
          color="error"
          variant="outlined"
          iconLeft={<IconClose />}
          onPress={onRemove}
          isDisabled={!canRemove}
          aria-label="حذف ردیف"
        />
      </td>
    </tr>
  );
}

function PaymentLineCard({
  index,
  canRemove,
  onRemove,
}: {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const method = useWatch<FormValues, `lines.${number}.method`>({
    name: `lines.${index}.method`,
  });
  const account = useWatch<FormValues, `lines.${number}.treasuryAccount`>({
    name: `lines.${index}.treasuryAccount`,
  });
  useClearAccountOnMethodChange(index, method);

  const methodLabel =
    FUND_ACCOUNT_TYPE_OPTIONS.find((option) => option.id === method)?.label ||
    "—";

  return (
    <div className="bg-surface-default rounded-8r gap-16x p-16x flex flex-col">
      <div className="gap-4x flex flex-wrap">
        <span className="body-base text-font-default">
          روش تسویه: <span className="text-font-brand">{methodLabel}</span>
        </span>
        <span className="body-base text-font-default">
          حساب:{" "}
          <span className="text-font-brand">
            {account?.label?.trim() || "—"}
          </span>
        </span>
      </div>
      <RField
        name={`lines.${index}.method`}
        label="روش تسویه"
        Component={ComboboxById}
        items={[...FUND_ACCOUNT_TYPE_OPTIONS]}
        placeholder="روش تسویه را انتخاب کنید"
        hasClear
        validate={validators.required}
        portal
      />
      <PaymentAccountField index={index} method={method} label="حساب" />
      <RField
        name={`lines.${index}.amount`}
        label="مبلغ"
        Component={TextInput}
        placeholder="مبلغ را وارد کنید"
        number
        validate={validators.required}
        Left={<span className="text-font-neutral body-base ps-4x">ریال</span>}
      />
      <Button
        color="error"
        variant="outlined"
        className="w-full"
        onPress={onRemove}
        isDisabled={!canRemove}
      >
        حذف ردیف
      </Button>
    </div>
  );
}
