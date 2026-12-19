"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { IconClose } from "icons";
import { useForm } from "react-hook-form";
import Badge from "st/components/Badge";
import Combobox, { type ComboOption } from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import {
  readDecimal,
  unwrapAvailablePayments,
  type AvailablePayment,
} from "./invoices.types";

type PaymentOption = ComboOption & {
  badgeLabel?: string;
};

type FormValues = {
  pick: PaymentOption | null;
  selected: PaymentOption[];
};

type Payload = {
  invoiceId: string;
};

const EMPTY_VALUES: FormValues = {
  pick: null,
  selected: [],
};

const paymentLabel = (payment: AvailablePayment) => {
  const account = payment.accountName?.trim() || "—";
  const description = payment.description?.trim();
  const title = description ? `${account} / ${description}` : account;
  const remaining = formatNumber(readDecimal(payment.availableAmount), "en");
  return `${title} - مانده: ${remaining} ریال`;
};

const paymentBadgeLabel = (payment: AvailablePayment) => {
  const account = payment.accountName?.trim() || "—";
  const description = payment.description?.trim();
  return description ? `${account} / ${description}` : account;
};

export default function AccountingInvoiceAllocatePaymentModal({
  ref,
}: {
  ref: ModalRefType;
}) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const { isOpen, close, payload } = useModalController<Payload>({
    ref,
    onOpen: () => methods.reset(EMPTY_VALUES),
    onClose: () => methods.reset(EMPTY_VALUES),
  });
  const invoiceId = payload?.invoiceId ?? "";
  // eslint-disable-next-line react-hooks/incompatible-library
  const selected = methods.watch("selected");

  const paymentsQuery = useApiQuery({
    url: GetApi.accountingInvoiceAvailablePayments.url(invoiceId),
    queryKey: GetApi.accountingInvoiceAvailablePayments.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });
  const selectedIds = new Set(selected.map((item) => String(item.id)));
  const options: PaymentOption[] = unwrapAvailablePayments(paymentsQuery.data)
    .filter((payment) => !selectedIds.has(String(payment.paymentId)))
    .map((payment) => ({
      id: payment.paymentId,
      label: paymentLabel(payment),
      badgeLabel: paymentBadgeLabel(payment),
    }));

  const { mutate, isPending } = useApiMutation({
    url: SendApi.allocateAccountingInvoicePayment(""),
    method: "POST",
    successMessage: "تخصیص دریافت با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      ...(invoiceId
        ? [
            GetApi.accountingInvoice.key(invoiceId),
            GetApi.accountingInvoiceSettlement.key(invoiceId),
            GetApi.accountingInvoiceAvailablePayments.key(invoiceId),
          ]
        : []),
      GetApi.accountingPayments.key,
    ],
    onSuccess: () => close(),
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  const handlePick = (value: PaymentOption | null) => {
    if (!value?.id) return;
    const current = methods.getValues("selected");
    if (current.some((item) => String(item.id) === String(value.id))) {
      methods.setValue("pick", null);
      return;
    }
    methods.setValue("selected", [...current, value], {
      shouldValidate: true,
    });
    methods.setValue("pick", null);
  };

  const handleRemove = (id: string | number) => {
    const next = methods
      .getValues("selected")
      .filter((item) => String(item.id) !== String(id));
    methods.setValue("selected", next, { shouldValidate: true });
  };

  const handleSubmit = (values: FormValues) => {
    if (!invoiceId || isPending || values.selected.length === 0) return;
    mutate(
      { paymentIds: values.selected.map((item) => String(item.id)) },
      SendApi.allocateAccountingInvoicePayment(invoiceId),
    );
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[600px]"
      modalName="تخصیص دریافت به فاکتور"
    >
      <RForm
        methods={methods}
        onSubmit={handleSubmit}
        className="gap-24x flex flex-col"
      >
        <ModalHeader
          title="دریافت‌های قبلی قابل تخصیص"
          description="دریافت‌های قبلی قابل تخصیص را انتخاب کنید. اعمال آن موجودی حساب را تغییر نمی‌دهد."
          onOpenChange={handleOpenChange}
        />

        {paymentsQuery.isError ? (
          <p className="body-base text-font-default text-right" role="alert">
            دریافت فهرست ممکن نبود.
          </p>
        ) : !paymentsQuery.isLoading &&
          options.length === 0 &&
          selected.length === 0 ? (
          <p className="body-base text-font-default text-right">
            مبلغ تخصیص‌نیافته‌ای وجود ندارد.
          </p>
        ) : null}

        <div className="gap-16x flex flex-col">
          <RField
            name="pick"
            label="انتخاب دریافت / پرداخت قبلی"
            Component={Combobox}
            items={options}
            placeholder="انتخاب کنید"
            canSearch
            portal
            isLoading={paymentsQuery.isLoading}
            hasStar
            onChange={handlePick}
            validate={(_value, values) =>
              (values as FormValues).selected.length > 0
                ? undefined
                : "حداقل یک دریافت انتخاب کنید"
            }
          />
          {selected.length > 0 ? (
            <div className="gap-8x flex flex-wrap justify-end">
              {selected.map((item) => (
                <Badge
                  key={String(item.id)}
                  variant="outlined"
                  color="neutral"
                  size="sm"
                  className="gap-4x flex max-w-full cursor-pointer items-center"
                  onClick={() => handleRemove(item.id)}
                >
                  <span className="truncate">
                    {item.badgeLabel ?? item.label}
                  </span>
                  <IconClose width={14} height={14} />
                </Badge>
              ))}
            </div>
          ) : null}
        </div>

        <ModalFooter
          onOpenChange={handleOpenChange}
          cancelButtonText="لغو و بازگشت"
          submitButtonText="ثبت دریافت / پرداخت"
          isPending={isPending}
          planLocked={!canWrite} planFeature="accounting"
          />
      </RForm>
    </ResponsiveModal>
  );
}
