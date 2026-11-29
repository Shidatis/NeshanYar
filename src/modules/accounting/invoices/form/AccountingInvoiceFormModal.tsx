"use client";

import {
  IconAdd,
  IconAltArrowDown,
  IconAltArrowUp,
  IconClose,
  IconMaximizeSquare,
} from "icons";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import { cn, getTodayYmd } from "st/utils/utils";
import { INVOICE_FORM_COPY, type InvoiceType } from "../invoices.types";
import AccountingInvoiceItemsTable, {
  type AccountingInvoiceItem,
} from "./AccountingInvoiceItemsTable";

const CustomDatePicker = dynamic(
  () => import("st/components/Form/DatePicker/CustomDatePicker"),
  { ssr: false },
);

type FormValues = {
  customer: ComboOption | null;
  invoiceDate: string;
  productSearch: ComboOption | null;
  scaffoldingCost: string;
  installCost: string;
  shippingCost: string;
  description: string;
  items: AccountingInvoiceItem[];
};

const MOCK_ITEMS: AccountingInvoiceItem[] = [
  {
    id: "1",
    title: "ورق",
    unit: "سانتی‌متر مربع",
    quantity: 1,
    unitPrice: 31_500_000,
    rowDiscount: 31_500_000,
    taxExempt: false,
  },
  {
    id: "2",
    title: "پلکسی",
    unit: "سانتی‌متر مربع",
    quantity: 1,
    unitPrice: 31_500_000,
    rowDiscount: 31_500_000,
    taxExempt: false,
  },
];

const EMPTY_VALUES: FormValues = {
  customer: null,
  invoiceDate: getTodayYmd(),
  productSearch: null,
  scaffoldingCost: "",
  installCost: "",
  shippingCost: "",
  description: "",
  items: MOCK_ITEMS,
};

const rial = (value: number) => `${formatNumber(value, "en")} ریال`;
const amount = (value: number) => formatNumber(value, "en");

type Props = {
  ref: ModalRefType;
  type?: InvoiceType;
};

export default function AccountingInvoiceFormModal({
  ref,
  type = "sale",
}: Props) {
  const copy = INVOICE_FORM_COPY[type];
  const methods = useForm<FormValues>({ defaultValues: EMPTY_VALUES });
  const [isZoomed, setIsZoomed] = useState(false);
  const [costsOpen, setCostsOpen] = useState(true);
  const items = useWatch({ control: methods.control, name: "items" }) ?? [];

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      methods.reset({
        ...EMPTY_VALUES,
        invoiceDate: getTodayYmd(),
        items: MOCK_ITEMS,
      });
      setIsZoomed(false);
      setCostsOpen(true);
    },
  });

  const itemsTotal = items.reduce(
    (sum, line) => sum + line.unitPrice * line.quantity,
    0,
  );
  const discountTotal = 0;
  const afterDiscount = itemsTotal - discountTotal;
  const taxAmount = 0;
  const finalAmount = afterDiscount + taxAmount;

  const close = () => setIsOpen(false);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName={copy.title}
      sheetBreakpoints={[]}
      modalClassName="max-sm:w-screen max-sm:max-w-none max-sm:h-[100dvh] max-sm:max-h-[100dvh] max-sm:rounded-none max-sm:p-16x"
      desktopModalClassName={cn(
        "max-sm:shadow-none sm:transition-[max-width,width,max-height,height] sm:duration-300",
        isZoomed
          ? "sm:w-screen sm:max-w-none! sm:h-[100dvh] sm:max-h-[100dvh]! sm:rounded-none!"
          : "sm:w-[min(1200px,92vw)] sm:max-w-[1200px]! sm:max-h-[90vh]",
      )}
      dialogClassName="gap-16x max-sm:h-full"
    >
      <div className="gap-16x flex items-start justify-between sm:items-center">
        <div className="gap-2x flex min-w-0 flex-1 flex-col">
          <h6 className="heading-b6 text-font-default">{copy.title}</h6>
          <p className="body-base text-font-neutral">{copy.subtitle}</p>
        </div>
        <div className="gap-8x flex shrink-0 items-center">
          <Button
            color="ghost"
            className="hidden sm:flex"
            iconLeft={<IconMaximizeSquare />}
            onPress={() => setIsZoomed((prev) => !prev)}
          >
            {isZoomed ? "کوچک‌نمایی فاکتور" : "بزرگنمایی فاکتور"}
          </Button>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            onPress={close}
            aria-label="بستن"
            shape="rounded"
          />
        </div>
      </div>

      <RForm
        methods={methods}
        onSubmit={() => close()}
        className="gap-16x flex min-h-0 flex-1 flex-col"
      >
        <div className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto">
          <FormAccordion
            title="اطلاعات پایه"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <div className="gap-16x grid grid-cols-1 md:grid-cols-2">
              <div className="gap-8x flex flex-col">
                <RField
                  name="customer"
                  label={copy.partyLabel}
                  Component={Combobox}
                  placeholder={
                    type === "sale"
                      ? "مشتری را انتخاب یا جستجو کنید"
                      : copy.partyPlaceholder
                  }
                  items={[]}
                  canSearch
                  portal
                  size="sm"
                />
                <button
                  type="button"
                  className="text-font-brand body-base gap-4x flex cursor-pointer items-center"
                >
                  ثبت مشتری جدید
                  <IconAdd />
                </button>
              </div>
              <RField
                name="invoiceDate"
                label="تاریخ فاکتور"
                Component={CustomDatePicker}
                size="sm"
              />
            </div>
          </FormAccordion>

          <FormAccordion title={copy.itemsTitle} defaultOpen>
            <div className="gap-16x flex flex-col">
              <div className="gap-16x flex flex-col items-stretch md:flex-row md:items-end">
                <div className="min-w-0 flex-1">
                  <RField
                    name="productSearch"
                    label="کالا یا خدمت"
                    Component={Combobox}
                    placeholder="کالا یا خدمت را انتخاب یا جستجو کنید ..."
                    items={[]}
                    canSearch
                    portal
                    size="sm"
                  />
                </div>
                <Button
                  variant="outlined"
                  color="primary"
                  iconLeft={<IconAdd />}
                  className="shrink-0"
                >
                  تعریف سریع کالا یا خدمت
                </Button>
              </div>

              <AccountingInvoiceItemsTable />
            </div>
          </FormAccordion>

          <FormAccordion
            title="جزئیات فاکتور"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <div className="gap-16x flex flex-col">
              <div className="border-border-subtle bg-surface-default rounded-10r overflow-hidden border">
                <button
                  type="button"
                  className="border-border-subtle bg-surface-defaultWhite p-16x gap-16x flex w-full items-center border-b"
                  onClick={() => setCostsOpen((prev) => !prev)}
                >
                  <span className="heading-6 text-font-default flex-1 text-right">
                    هزینه‌ها
                  </span>
                  {costsOpen ? (
                    <IconAltArrowUp className="size-6 shrink-0" />
                  ) : (
                    <IconAltArrowDown className="size-6 shrink-0" />
                  )}
                </button>
                {costsOpen ? (
                  <div className="gap-16x p-16x grid grid-cols-1 md:grid-cols-3">
                    <RField
                      name="scaffoldingCost"
                      label="هزینه داربست ( ریال )"
                      Component={TextInput}
                      placeholder="مبلغ را به ریال وارد کنید"
                      size="sm"
                    />
                    <RField
                      name="installCost"
                      label="هزینه نصب (ریال)"
                      Component={TextInput}
                      placeholder="مبلغ را به ریال وارد کنید"
                      size="sm"
                    />
                    <RField
                      name="shippingCost"
                      label="هزینه باربری (ریال)"
                      Component={TextInput}
                      placeholder="مبلغ را به ریال وارد کنید"
                      size="sm"
                    />
                  </div>
                ) : null}
              </div>

              <div className="gap-8x flex flex-col items-start">
                <Button iconLeft={<IconAdd />}>افزودن مواد مصرفی</Button>
                <p className="heading-6 text-font-default text-right">
                  مواد مصرفی علاوه بر اقلام کالایی فاکتور از انبار کسر می‌شوند.
                </p>
              </div>

              <RField
                name="description"
                label="توضیحات ( اختیاری )"
                Component={TextAreaInput}
                placeholder="توضیحات فاکتور را وارد کنید"
                size="sm"
              />
            </div>
          </FormAccordion>

          <div className="bg-surface-default border-border-subtle rounded-12r gap-16x px-16x py-24x flex flex-col border-t">
            <div className="border-border-subtle py-16x border-b">
              <h5 className="heading-b5 text-font-default text-right">
                فاکتور نهایی
              </h5>
            </div>
            <div className="border-border-subtle divide-border-subtle flex flex-col divide-y divide-dashed border-b border-dashed">
              <SummaryRow label="جمع اقلام" value={amount(itemsTotal)} />
              <SummaryRow label="تخفیف کلی" value={rial(discountTotal)} />
              <SummaryRow
                label="مبلغ پس از تخفیف"
                value={amount(afterDiscount)}
              />
              <SummaryRow
                label="مالیات بر ارزش افزوده"
                value={rial(taxAmount)}
              />
            </div>
            <div className="bg-surface-defaultWhite gap-16x p-16x flex items-center justify-between">
              <p className="body-Blg text-font-brand">{amount(finalAmount)}</p>
              <p className="heading-b5 text-font-default">مبلغ نهایی</p>
            </div>
            <div className="gap-16x flex flex-col-reverse sm:flex-row">
              <Button
                color="ghost"
                className="w-full sm:w-auto"
                onPress={close}
              >
                لغو و بازگشت
              </Button>
              <Button type="submit" className="w-full sm:w-auto">
                {copy.submitLabel}
              </Button>
            </div>
          </div>
        </div>
      </RForm>
    </ResponsiveModal>
  );
}

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="gap-16x py-12x flex items-center justify-between">
    <p className="body-Bmd text-font-default">{value}</p>
    <p className="heading-5 text-font-default text-right">{label}</p>
  </div>
);
