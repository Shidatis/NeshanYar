"use client";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { useForm } from "react-hook-form";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { validators } from "st/constants/validators";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  readDecimal,
  unwrapAvailableCheques,
  type AvailableCheque,
} from "./invoices.types";

type ChequeOption = ComboOption & {
  availableAmount?: number;
};

type FormValues = {
  cheque: ChequeOption | null;
  amount: string;
};

type Payload = {
  invoiceId: string;
};

const EMPTY_VALUES: FormValues = {
  cheque: null,
  amount: "",
};

const chequeLabel = (cheque: AvailableCheque) => {
  const bank = cheque.bankName?.trim() || "—";
  const number = cheque.number?.trim() || "—";
  const remaining = formatNumber(readDecimal(cheque.availableAmount), "en");
  return `چک / ${bank} / ${number} قابل تخصیص: ${remaining} ریال`;
};

const validateAmount = (value: unknown, values: FormValues) => {
  if (value == null || value === "") return "این فیلد نمیتواند خالی باشد";
  const amount = readDecimal(value);
  if (amount <= 0) return "مبلغ باید بیشتر از صفر باشد";
  const available = readDecimal(values.cheque?.availableAmount);
  if (amount > available) return "مبلغ از مانده قابل تخصیص بیشتر است";
};

export default function AccountingInvoiceChequeAllocation({
  ref,
}: {
  ref: ModalRefType;
}) {
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { isOpen, close, payload } = useModalController<Payload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });
  const invoiceId = payload?.invoiceId ?? "";

  const chequesQuery = useApiQuery({
    url: GetApi.accountingChequesAvailableForInvoice.url(invoiceId),
    queryKey: GetApi.accountingChequesAvailableForInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });
  const options: ChequeOption[] = unwrapAvailableCheques(chequesQuery.data).map(
    (cheque) => ({
      id: cheque.id,
      label: chequeLabel(cheque),
      availableAmount: readDecimal(cheque.availableAmount),
    }),
  );

  const { mutate, isPending } = useApiMutation({
    url: SendApi.allocateAccountingCheque(""),
    method: "POST",
    successMessage: "تخصیص چک با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      ...(invoiceId
        ? [
            GetApi.accountingInvoice.key(invoiceId),
            GetApi.accountingInvoiceSettlement.key(invoiceId),
            GetApi.accountingChequesAvailableForInvoice.key(invoiceId),
          ]
        : []),
      GetApi.accountingCheques.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handleSubmit = (values: FormValues) => {
    if (!invoiceId || isPending || !values.cheque?.id) return;
    const amount = readDecimal(values.amount);
    const available = readDecimal(values.cheque.availableAmount);
    if (amount <= 0 || amount > available) return;
    mutate(
      { invoiceId, amount },
      SendApi.allocateAccountingCheque(String(values.cheque.id)),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تخصیص چک به فاکتور"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="تخصیص چک به فاکتور"
          description="چک‌های در انتظارِ همین شخص که هنوز به هیچ فاکتوری تخصیص داده نشده‌اند را انتخاب کنید. پس از تخصیص، چک از این فهرست حذف می‌شود و مانده فاکتور به‌روزرسانی خواهد شد؛ موجودی بانک یا صندوق تغییری نمی‌کند."
          onOpenChange={handleOpenChange}
        />

        {chequesQuery.isError ? (
          <p className="body-base text-font-default text-right" role="alert">
            دریافت چک‌های قابل تخصیص ممکن نبود.
          </p>
        ) : !chequesQuery.isLoading && options.length === 0 ? (
          <p className="body-base text-font-default text-right">
            چک قابل تخصیصی برای این شخص وجود ندارد.
          </p>
        ) : null}

        <div className="gap-16x flex flex-col">
          <RField
            name="cheque"
            label="انتخاب چک"
            Component={Combobox}
            items={options}
            placeholder="انتخاب کنید"
            canSearch
            portal
            isLoading={chequesQuery.isLoading}
            hasStar
            validate={validators.required}
          />
          <RField
            name="amount"
            label="مبلغ تخصیص (ریال)"
            Component={TextInput}
            placeholder="مبلغ را به ریال وارد کنید"
            number
            hasSeparator
            hasStar
            validate={validateAmount}
          />
          <p className="body-base text-font-neutral text-right">
            چک‌های تخصیص‌یافته دیگر در فهرست انتخاب نمایش داده نمی‌شوند.
          </p>
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت تخصیص"
          isPending={isPending}
        />
      </RForm>
    </ResponsiveModal>
  );
}
