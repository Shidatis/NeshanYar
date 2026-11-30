"use client";

import AccountingPartyFormModal from "@/modules/accounting/parties/AccountingPartyFormModal";
import AccountingProductFormModal from "@/modules/accounting/products/AccountingProductFormModal";
import AccountingProductInitialInventoryModal from "@/modules/accounting/products/AccountingProductInitialInventoryModal";
import {
  IconAdd,
  IconAltArrowDown,
  IconAltArrowUp,
  IconClose,
  IconMaximizeSquare,
} from "icons";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Button from "st/components/Button";
import Combobox, {
  type ComboOption,
} from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextAreaInput from "st/components/Form/TextAreaInput";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import { GetApi, SendApi } from "st/constants/api";
import {
  ModalRefType,
  useModalController,
  useModalRef,
} from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { cn, getTodayYmd } from "st/utils/utils";
import {
  INVOICE_FORM_COPY,
  INVOICE_PARTY_ROLE,
  SHIPPING_PAYER_OPTIONS,
  type InvoiceType,
} from "../invoices.types";
import AccountingConsumablesModal, {
  type AccountingConsumableItem,
} from "./AccountingConsumablesModal";
import AccountingInvoiceItemsTable, {
  appliedRowDiscount,
  lineBeforeDiscount,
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
  freightPayer: ComboOption | null;
  description: string;
  items: AccountingInvoiceItem[];
  consumables: AccountingConsumableItem[];
};

const EMPTY_VALUES: FormValues = {
  customer: null,
  invoiceDate: getTodayYmd(),
  productSearch: null,
  scaffoldingCost: "",
  installCost: "",
  shippingCost: "",
  freightPayer: SHIPPING_PAYER_OPTIONS[0],
  description: "",
  items: [],
  consumables: [],
};

const toInvoiceItem = (
  product: {
    id: string;
    name: string;
    unit?: string | null;
    defaultSalePrice?: number | null;
    isService?: boolean;
    currentStock?: number | null;
  },
  type: InvoiceType,
): AccountingInvoiceItem => ({
  id: product.id,
  title: product.name,
  unit: product.unit || "",
  quantity: 1,
  unitPrice: type === "purchase" ? 0 : (product.defaultSalePrice ?? 0),
  rowDiscount: 0,
  taxExempt: false,
  isService: product.isService === true,
  currentStock: product.isService ? null : (product.currentStock ?? 0),
});

const parseAmount = (value?: string) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const readProductStock = (value: ComboOption) => {
  const openingStock = value.openingStock as
    | { quantity?: number | string }
    | null
    | undefined;
  const quantity = Number(openingStock?.quantity);
  return Number.isFinite(quantity) ? quantity : 0;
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
  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: "items",
    keyName: "key",
  });
  const productFormRef = useModalRef();
  const inventoryRef = useModalRef();
  const partyFormRef = useModalRef();
  const consumablesRef = useModalRef();
  const { showToast } = useToast();
  const [isZoomed, setIsZoomed] = useState(false);
  const [costsOpen, setCostsOpen] = useState(true);
  const items = useWatch({ control: methods.control, name: "items" }) ?? [];
  const [scaffoldingCost, installCost, shippingCost] = useWatch({
    control: methods.control,
    name: ["scaffoldingCost", "installCost", "shippingCost"],
  });

  const { isOpen, setIsOpen } = useModalController({
    ref,
    onOpen: () => {
      methods.reset({
        ...EMPTY_VALUES,
        invoiceDate: getTodayYmd(),
      });
      setIsZoomed(false);
      setCostsOpen(true);
    },
  });

  const itemsTotal = items.reduce(
    (sum, line) => sum + lineBeforeDiscount(line),
    0,
  );
  const discountTotal = items.reduce(
    (sum, line) => sum + appliedRowDiscount(line),
    0,
  );
  const afterDiscount = itemsTotal - discountTotal;
  const extraCosts =
    parseAmount(scaffoldingCost) +
    parseAmount(installCost) +
    parseAmount(shippingCost);
  const taxAmount = 0;
  const finalAmount = afterDiscount + taxAmount + extraCosts;

  const close = () => setIsOpen(false);

  const { mutate: createInvoice, isPending } = useApiMutation({
    url: SendApi.createAccountingInvoice,
    method: "POST",
    successMessage: "فاکتور با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      GetApi.accountingInvoicesSummary.key,
    ],
    onSuccess: () => close(),
  });

  const addProductRow = (product: {
    id: string;
    name: string;
    unit?: string | null;
    defaultSalePrice?: number | null;
    isService?: boolean;
    currentStock?: number | null;
  }) => {
    append(toInvoiceItem(product, type));
  };

  const rejectOutOfStock = () => {
    showToast({
      type: "error",
      content: "این کالا موجودی ندارد و به فاکتور فروش اضافه نشد.",
      duration: 3000,
    });
  };

  const handleProductSelect = (value: ComboOption | null) => {
    if (!value) return;
    const isService = value.isService === true;
    const currentStock = readProductStock(value);
    if (type === "sale" && !isService && currentStock <= 0) {
      rejectOutOfStock();
      methods.setValue("productSearch", null);
      return;
    }
    addProductRow({
      id: String(value.id),
      name: String(value.label ?? ""),
      unit: typeof value.unit === "string" ? value.unit : "",
      isService,
      currentStock: isService ? null : currentStock,
      defaultSalePrice:
        typeof value.defaultSalePrice === "number"
          ? value.defaultSalePrice
          : null,
    });
    methods.setValue("productSearch", null);
  };

  const handleCreatedProduct = (product: {
    id: string;
    name: string;
    unit?: string | null;
    defaultSalePrice?: number | null;
    isService: boolean;
  }) => {
    if (type === "sale" && !product.isService) {
      rejectOutOfStock();
      return;
    }
    addProductRow(product);
  };

  const handleSubmit = (values: FormValues) => {
    if (isPending) return;
    if (!values.customer?.id) {
      showToast({
        type: "error",
        content: "طرف حساب را انتخاب کنید.",
        duration: 3000,
      });
      return;
    }
    if (!values.invoiceDate) {
      showToast({
        type: "error",
        content: "تاریخ فاکتور را انتخاب کنید.",
        duration: 3000,
      });
      return;
    }
    if (!values.items.length) {
      showToast({
        type: "error",
        content: "حداقل یک قلم به فاکتور اضافه کنید.",
        duration: 3000,
      });
      return;
    }

    const scaffolding = parseAmount(values.scaffoldingCost);
    const installation = parseAmount(values.installCost);
    const freight = parseAmount(values.shippingCost);
    const description = values.description.trim();
    const materials = values.consumables
      .filter((line) => line.quantity > 0)
      .map((line) => ({ productId: line.id, quantity: line.quantity }));
    const freightPayer = String(values.freightPayer?.id ?? "none");

    const payload: Record<string, unknown> = {
      type,
      date: values.invoiceDate.slice(0, 10),
      partyId: String(values.customer.id),
      discountAmount: values.items.reduce(
        (sum, item) => sum + appliedRowDiscount(item),
        0,
      ),
      items: values.items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discountAmount: appliedRowDiscount(item),
        isTaxExempt: item.taxExempt,
      })),
    };

    if (description) payload.description = description;
    if (scaffolding > 0) {
      payload.scaffoldingCost = scaffolding;
      payload.scaffoldingOnCustomer = true;
    }
    if (installation > 0) {
      payload.installationCost = installation;
      payload.installationOnCustomer = true;
    }
    if (type === "sale" && freight > 0) {
      payload.saleFreightCost = freight;
      payload.saleFreightOnCustomer = true;
    }
    if (type === "purchase" && (freight > 0 || freightPayer !== "none")) {
      payload.freightAmount = freight;
      payload.freightPayer = freightPayer;
    }
    if (materials.length) payload.materials = materials;

    createInvoice(payload);
  };

  return (
    <>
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
        onSubmit={handleSubmit}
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
                <ComboboxData
                  url={GetApi.accountingParties.url}
                  queryKey={[
                    ...GetApi.accountingParties.key,
                    "invoice-party",
                    INVOICE_PARTY_ROLE[type],
                  ]}
                  datakey="data.items"
                  id="id"
                  label="name"
                  hasPagination
                  params={{ role: INVOICE_PARTY_ROLE[type] }}
                >
                  <RField
                    name="customer"
                    label={copy.partyLabel}
                    Component={Combobox}
                    placeholder={
                      type === "sale"
                        ? "مشتری را انتخاب یا جستجو کنید"
                        : copy.partyPlaceholder
                    }
                    canSearch
                    portal
                    size="sm"
                  />
                </ComboboxData>
                <button
                  type="button"
                  className="text-font-brand body-base gap-4x flex cursor-pointer items-center"
                  onClick={() => partyFormRef.current.open()}
                >
                  {type === "sale" ? "ثبت مشتری جدید" : "ثبت شخص جدید"}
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
                  <ComboboxData
                    url={GetApi.accountingProducts.url}
                    queryKey={[
                      ...GetApi.accountingProducts.key,
                      "invoice-items",
                      "active",
                    ]}
                    datakey="data.items"
                    id="id"
                    label="name"
                    hasPagination
                    params={{ isActive: "true" }}
                  >
                    <RField
                      name="productSearch"
                      label="کالا یا خدمت"
                      Component={Combobox}
                      placeholder="کالا یا خدمت را انتخاب یا جستجو کنید ..."
                      canSearch
                      portal
                      size="sm"
                      onChange={handleProductSelect}
                    />
                  </ComboboxData>
                </div>
                <Button
                  variant="outlined"
                  color="primary"
                  iconLeft={<IconAdd />}
                  className="shrink-0"
                  onPress={() => productFormRef.current.open()}
                >
                  تعریف سریع کالا یا خدمت
                </Button>
              </div>

              <AccountingInvoiceItemsTable
                fields={fields}
                remove={remove}
                limitStock={type === "sale"}
              />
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
                    {type === "purchase" ? (
                      <RField
                        name="freightPayer"
                        label="پرداخت‌کننده باربری"
                        Component={Combobox}
                        items={[...SHIPPING_PAYER_OPTIONS]}
                        hasClear={false}
                        portal
                        size="sm"
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="gap-8x flex flex-col items-start">
                <Button
                  iconLeft={<IconAdd />}
                  onPress={() =>
                    consumablesRef.current.open(
                      methods.getValues("consumables"),
                    )
                  }
                >
                  افزودن مواد مصرفی
                </Button>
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
              <SummaryRow label="هزینه‌ها" value={rial(extraCosts)} />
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
              <Button
                type="submit"
                className="w-full sm:w-auto"
                isPending={isPending}
              >
                {copy.submitLabel}
              </Button>
            </div>
          </div>
        </div>
      </RForm>
      </ResponsiveModal>
      <AccountingProductFormModal
        ref={productFormRef}
        onCreated={handleCreatedProduct}
        onCreatedWithInitialInventory={(product) =>
          inventoryRef.current.open(product)
        }
      />
      <AccountingProductInitialInventoryModal ref={inventoryRef} />
      <AccountingPartyFormModal ref={partyFormRef} />
      <AccountingConsumablesModal
        ref={consumablesRef}
        onAssign={(items) => methods.setValue("consumables", items)}
      />
    </>
  );
}

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className="gap-16x py-12x flex items-center justify-between">
    <p className="body-Bmd text-font-default">{value}</p>
    <p className="heading-5 text-font-default text-right">{label}</p>
  </div>
);
