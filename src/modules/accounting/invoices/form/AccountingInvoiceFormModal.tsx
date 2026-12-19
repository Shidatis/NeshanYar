"use client";

import { RFieldRialTomanHint } from "@/modules/accounting/RialTomanHint";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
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
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import type { AccountingInventoryItem } from "@/modules/accounting/inventory/inventory.types";
import { buildStockBase, rowStockCap, usageFromLines } from "./invoiceStock";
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
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import {
  ModalRefType,
  useModalController,
  useModalRef,
} from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { cn, getTodayYmd } from "st/utils/utils";
import {
  INVOICE_FORM_COPY,
  INVOICE_PARTY_ROLE,
  SHIPPING_PAYER_OPTIONS,
  invoiceItemName,
  readDecimal,
  readDefaultVatRate,
  vatAmount,
  type AccountingInvoice,
  type AccountingInvoiceDetail,
  type InvoiceFormType,
} from "../invoices.types";
import AccountingConsumablesModal, {
  type AccountingConsumableItem,
} from "./AccountingConsumablesModal";
import AccountingInvoiceItemsTable, {
  appliedRowDiscount,
  lineBeforeDiscount,
  type AccountingInvoiceItem,
} from "./AccountingInvoiceItemsTable";
import { validators } from "st/constants/validators";

type FormValues = {
  customer: ComboOption | null;
  invoiceDate: string;
  productSearch: ComboOption | null;
  scaffoldingCost: string;
  installCost: string;
  shippingCost: string;
  freightPayer: ComboOption | null;
  overallDiscount: string;
  taxRate: string;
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
  overallDiscount: "",
  taxRate: "",
  description: "",
  items: [],
  consumables: [],
};

const purchaseLineUnit = (
  saleUnit?: string | null,
  purchaseUnit?: string | null,
) => purchaseUnit?.trim() || saleUnit || "";

const toInvoiceItem = (
  product: {
    id: string;
    name: string;
    unit?: string | null;
    purchaseUnit?: string | null;
    defaultSalePrice?: number | null;
    isService?: boolean;
    currentStock?: number | null;
  },
  type: InvoiceFormType,
): AccountingInvoiceItem => ({
  id: product.id,
  title: product.name,
  unit:
    type === "purchase"
      ? purchaseLineUnit(product.unit, product.purchaseUnit)
      : product.unit || "",
  quantity: 1,
  unitPrice: type === "purchase" ? 0 : (product.defaultSalePrice ?? 0),
  rowDiscount: 0,
  taxExempt: true,
  isService: product.isService === true,
  currentStock: product.isService ? null : (product.currentStock ?? 0),
});

const parseAmount = (value?: string) =>
  Number(normalizeDigits(String(value ?? ""))) || 0;

const readSalePrice = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const price = Number(normalizeDigits(value));
    return Number.isFinite(price) ? price : null;
  }
  return null;
};

type InventoryListResponse =
  | AccountingInventoryItem[]
  | {
      items?: AccountingInventoryItem[];
      data?: AccountingInventoryItem[] | { items?: AccountingInventoryItem[] };
    };

const unwrapInventoryItems = (response?: InventoryListResponse | null) => {
  if (!response) return [];
  if (Array.isArray(response)) return response;
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (response.data && Array.isArray(response.data.items)) {
    return response.data.items;
  }
  return [];
};

const rial = (value: number) => `${formatNumber(value, "en")} ریال`;
const amount = (value: number) => formatNumber(value, "en");
const moneyInput = (value: unknown) =>
  value == null || value === "" ? "" : String(readDecimal(value));

type DetailResponse =
  AccountingInvoiceDetail | { data: AccountingInvoiceDetail };

const unwrapDetail = (response?: DetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
};

/** Quantities already deducted from warehouse for this saved invoice (sale lines + materials). */
const reservedFromDetail = (detail: AccountingInvoiceDetail) => {
  const saleLines =
    detail.type === "sale"
      ? (detail.items ?? []).map((item) => ({
          id: item.productId,
          quantity: readDecimal(item.quantity),
          isService: item.isService === true,
        }))
      : [];
  return usageFromLines(
    saleLines,
    (detail.materials ?? []).map((material) => ({
      id: material.productId,
      quantity: readDecimal(material.quantity),
    })),
  );
};

const applySharedStockCaps = (
  values: FormValues,
  stockBase: Map<string, number>,
): FormValues => {
  const usage = usageFromLines(values.items, values.consumables);
  return {
    ...values,
    items: values.items.map((item) => {
      if (item.isService) return { ...item, currentStock: null };
      const total = usage.get(item.id) ?? 0;
      return {
        ...item,
        currentStock: rowStockCap(
          stockBase,
          item.id,
          item.quantity || 0,
          total,
        ),
      };
    }),
    consumables: values.consumables.map((line) => {
      const total = usage.get(line.id) ?? 0;
      return {
        ...line,
        currentStock: rowStockCap(
          stockBase,
          line.id,
          line.quantity || 0,
          total,
        ),
      };
    }),
  };
};

const toFormValues = (
  detail: AccountingInvoiceDetail,
  stockBase: Map<string, number>,
): FormValues => {
  const invoiceType = detail.type;
  const freight =
    invoiceType === "purchase" ? detail.freightAmount : detail.saleFreightCost;
  const payer =
    SHIPPING_PAYER_OPTIONS.find(
      (option) => option.id === detail.freightPayer,
    ) ?? SHIPPING_PAYER_OPTIONS[0];

  const draft: FormValues = {
    customer: detail.partyId
      ? {
          id: detail.partyId,
          label: detail.partyName || detail.personName || "",
        }
      : null,
    invoiceDate: (detail.date || detail.invoiceDate || "").slice(0, 10),
    productSearch: null,
    scaffoldingCost: moneyInput(detail.scaffoldingCost),
    installCost: moneyInput(detail.installationCost),
    shippingCost: moneyInput(freight),
    freightPayer: payer,
    overallDiscount:
      invoiceType === "purchase" ? moneyInput(detail.discountAmount) : "",
    taxRate: "",
    description: detail.description ?? "",
    items: (detail.items ?? []).map((item) => ({
      id: item.productId,
      title: invoiceItemName(item) || item.productId,
      unit:
        invoiceType === "purchase" || invoiceType === "purchase_return"
          ? purchaseLineUnit(item.unit, item.purchaseUnit)
          : item.unit || "",
      quantity: readDecimal(item.quantity),
      unitPrice: readDecimal(item.unitPrice),
      rowDiscount: readDecimal(item.discountAmount),
      taxExempt: item.isTaxExempt ?? true,
      isService: item.isService === true,
      currentStock: null,
    })),
    consumables: (detail.materials ?? []).map((material) => ({
      id: material.productId,
      name: material.name || material.productName || material.productId,
      unit: material.unit || "",
      currentStock: 0,
      quantity: readDecimal(material.quantity),
    })),
  };

  return applySharedStockCaps(draft, stockBase);
};

type Props = {
  ref: ModalRefType;
  type?: InvoiceFormType;
};

export default function AccountingInvoiceFormModal({
  ref,
  type = "sale",
}: Props) {
  const canWrite = useAccountingWrite();
  const notifyPlanLock = useNotifyPlanLock();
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
  const consumables =
    useWatch({ control: methods.control, name: "consumables" }) ?? [];
  const [scaffoldingCost, installCost, shippingCost] = useWatch({
    control: methods.control,
    name: ["scaffoldingCost", "installCost", "shippingCost"],
  });
  const [stockBase, setStockBase] = useState<Map<string, number>>(
    () => new Map(),
  );

  const {
    isOpen,
    setIsOpen,
    payload: invoice,
  } = useModalController<AccountingInvoice>({
    ref,
    onOpen: (row) => {
      methods.reset({
        ...EMPTY_VALUES,
        invoiceDate: row?.id ? "" : getTodayYmd(),
      });
      setStockBase(new Map());
      setIsZoomed(false);
      setCostsOpen(true);
    },
  });
  const invoiceId = invoice?.id ?? "";
  const isEdit = !!invoiceId;
  const {
    data: detailResponse,
    isLoading: isDetailLoading,
    isError,
  } = useApiQuery<DetailResponse>({
    url: GetApi.accountingInvoice.url(invoiceId),
    queryKey: GetApi.accountingInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && isEdit },
  });
  const detail = unwrapDetail(detailResponse);
  const { data: settings } = useApiQuery({
    url: GetApi.accountingInvoiceSettings.url,
    queryKey: GetApi.accountingInvoiceSettings.key,
    queryOptions: { enabled: isOpen },
  });
  const vatRate = readDefaultVatRate(settings);
  const { data: inventoryResponse } = useApiQuery<InventoryListResponse>({
    url: GetApi.accountingInventory.url,
    queryKey: [...GetApi.accountingInventory.key, "invoice-stock"],
    params: { limit: 500, page: 1, isActive: "true" },
    queryOptions: { enabled: isOpen },
  });
  const warehouseByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of unwrapInventoryItems(inventoryResponse)) {
      map.set(String(item.id), Number(item.quantity) || 0);
    }
    return map;
  }, [inventoryResponse]);
  const liveStock = (productId: string) =>
    warehouseByProductId.get(productId) ?? 0;

  const lineItemsUsage = useMemo(
    () => (type === "sale" ? usageFromLines(items, []) : new Map()),
    [items, type],
  );

  useEffect(() => {
    if (!isOpen) return;
    if (isEdit) {
      if (!detail || (detail.id && detail.id !== invoiceId)) return;
      const reserved = reservedFromDetail(detail);
      const nextBase = buildStockBase(warehouseByProductId, reserved);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStockBase(nextBase);
      methods.reset(toFormValues(detail, nextBase));
      return;
    }
    setStockBase(buildStockBase(warehouseByProductId, new Map()));
  }, [detail, invoiceId, isEdit, isOpen, methods, warehouseByProductId]);

  useEffect(() => {
    if (!isOpen || type !== "sale") return;
    const usage = usageFromLines(items, consumables);
    items.forEach((item, index) => {
      if (item.isService) {
        if (item.currentStock != null) {
          methods.setValue(`items.${index}.currentStock`, null, {
            shouldDirty: false,
          });
        }
        return;
      }
      const total = usage.get(item.id) ?? 0;
      const base =
        stockBase.get(item.id) ?? warehouseByProductId.get(item.id) ?? 0;
      const cap = rowStockCap(
        new Map([[item.id, base]]),
        item.id,
        item.quantity || 0,
        total,
      );
      if (item.currentStock !== cap) {
        methods.setValue(`items.${index}.currentStock`, cap, {
          shouldDirty: false,
        });
      }
    });
  }, [
    consumables,
    isOpen,
    items,
    methods,
    stockBase,
    type,
    warehouseByProductId,
  ]);

  useEffect(() => {
    if (!isOpen || type !== "purchase" || !vatRate) return;
    if (methods.getValues("taxRate")) return;
    methods.setValue("taxRate", String(vatRate));
  }, [detail, isOpen, methods, type, vatRate]);

  const extraCosts =
    (type === "purchase"
      ? 0
      : parseAmount(scaffoldingCost) + parseAmount(installCost)) +
    parseAmount(shippingCost);
  const itemsTotal =
    items.reduce((sum, line) => sum + lineBeforeDiscount(line), 0) + extraCosts;
  const rowDiscountTotal = items.reduce(
    (sum, line) => sum + appliedRowDiscount(line),
    0,
  );
  const discountTotal = rowDiscountTotal;
  const afterDiscount = itemsTotal - discountTotal;
  const taxable = items.reduce((sum, line) => {
    if (line.taxExempt) return sum;
    return sum + lineBeforeDiscount(line) - appliedRowDiscount(line);
  }, 0);
  const taxAmount = vatAmount(taxable, vatRate);
  const finalAmount = afterDiscount + taxAmount;

  const close = () => setIsOpen(false);

  const { mutate: saveInvoice, isPending } = useApiMutation({
    url: isEdit
      ? SendApi.editAccountingInvoice(invoiceId)
      : SendApi.createAccountingInvoice,
    method: isEdit ? "PUT" : "POST",
    successMessage: isEdit
      ? "فاکتور با موفقیت ویرایش شد"
      : "فاکتور با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      GetApi.accountingInvoicesSummary.key,
      GetApi.accountingInventory.key,
      ...(isEdit ? [GetApi.accountingInvoice.key(invoiceId)] : []),
    ],
    onSuccess: () => close(),
  });

  const addProductRow = (product: {
    id: string;
    name: string;
    unit?: string | null;
    purchaseUnit?: string | null;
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

  const ensureStockBase = (productId: string) => {
    const existing = stockBase.get(productId);
    if (existing != null) return existing;
    const warehouse = liveStock(productId);
    setStockBase((prev) => {
      if (prev.has(productId)) return prev;
      const next = new Map(prev);
      next.set(productId, warehouse);
      return next;
    });
    return warehouse;
  };

  const remainingForProduct = (productId: string) => {
    const base = ensureStockBase(productId);
    const used =
      usageFromLines(
        methods.getValues("items"),
        methods.getValues("consumables"),
      ).get(productId) ?? 0;
    return base - used;
  };

  const handleProductSelect = (value: ComboOption | null) => {
    if (!value) return;
    const isService = value.isService === true;
    const productId = String(value.id);
    const remaining = isService ? null : remainingForProduct(productId);
    if (type === "sale" && !isService && (remaining ?? 0) <= 0) {
      rejectOutOfStock();
      methods.setValue("productSearch", null);
      return;
    }
    addProductRow({
      id: productId,
      name: String(value.label ?? ""),
      unit: typeof value.unit === "string" ? value.unit : "",
      purchaseUnit:
        typeof value.purchaseUnit === "string" ? value.purchaseUnit : "",
      isService,
      currentStock: isService ? null : remaining,
      defaultSalePrice: readSalePrice(value.defaultSalePrice),
    });
    methods.setValue("productSearch", null);
  };

  const handleCreatedProduct = (product: {
    id: string;
    name: string;
    unit?: string | null;
    purchaseUnit?: string | null;
    defaultSalePrice?: number | null;
    isService: boolean;
  }) => {
    const remaining = product.isService
      ? null
      : remainingForProduct(product.id);
    if (type === "sale" && !product.isService && (remaining ?? 0) <= 0) {
      rejectOutOfStock();
      return;
    }
    addProductRow({ ...product, currentStock: remaining });
  };

  const handleSubmit = (values: FormValues) => {
    if (!canWrite) {
      notifyPlanLock?.("accounting");
      return;
    }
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

    if (type === "sale") {
      const usage = usageFromLines(values.items, values.consumables);
      for (const [productId, used] of usage) {
        const base =
          stockBase.get(productId) ?? warehouseByProductId.get(productId) ?? 0;
        if (used > base) {
          showToast({
            type: "error",
            content: "جمع مقدار کالا و مواد مصرفی از موجودی بیشتر است.",
            duration: 3000,
          });
          return;
        }
      }
    }

    const scaffolding =
      type === "purchase" ? 0 : parseAmount(values.scaffoldingCost);
    const installation =
      type === "purchase" ? 0 : parseAmount(values.installCost);
    const freight = parseAmount(values.shippingCost);
    const description = values.description.trim();
    const materials =
      type === "purchase"
        ? []
        : values.consumables
            .filter((line) => line.quantity > 0)
            .map((line) => ({ productId: line.id, quantity: line.quantity }));

    const payload: Record<string, unknown> = {
      type,
      date: values.invoiceDate.slice(0, 10),
      partyId: String(values.customer.id),
      items: values.items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        discountAmount: appliedRowDiscount(item),
        isTaxExempt: item.taxExempt,
      })),
    };
    if (type === "purchase") {
      payload.discountAmount = values.items.reduce(
        (sum, item) => sum + appliedRowDiscount(item),
        0,
      );
    }

    if (description) payload.description = description;

    // Always send costs/materials so edit can clear prior values (0 / []).
    payload.scaffoldingCost = scaffolding;
    payload.scaffoldingOnCustomer = scaffolding > 0;
    payload.installationCost = installation;
    payload.installationOnCustomer = installation > 0;
    if (type === "sale") {
      payload.saleFreightCost = freight;
      payload.saleFreightOnCustomer = freight > 0;
    }
    if (type === "purchase") {
      payload.freightAmount = freight;
    }
    payload.materials = materials;

    saveInvoice(payload);
  };

  const title = isEdit
    ? type === "sale"
      ? "ویرایش فاکتور فروش"
      : "ویرایش فاکتور خرید"
    : copy.title;
  const subtitle = isEdit ? "اطلاعات فاکتور را ویرایش کنید" : copy.subtitle;
  const submitLabel = isEdit ? "ذخیره تغییرات" : copy.submitLabel;

  return (
    <>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        modalName={copy.title}
        sheetBreakpoints={[]}
        modalClassName="max-sm:h-auto! max-sm:max-h-none! max-sm:min-h-[100dvh] max-sm:w-screen max-sm:max-w-none! max-sm:overflow-visible! max-sm:rounded-none max-sm:p-16x"
        overlayClassName="max-sm:items-start! max-sm:overflow-y-auto!"
        desktopOverlayClassName={
          isZoomed ? "items-start! overflow-y-auto!" : undefined
        }
        desktopModalClassName={cn(
          "max-sm:shadow-none sm:transition-[max-width,width,max-height,height] sm:duration-300",
          isZoomed
            ? "sm:h-auto! sm:max-h-none! sm:min-h-[100dvh] sm:w-screen sm:max-w-none! sm:overflow-visible! sm:rounded-none!"
            : "sm:w-[min(1200px,92vw)] sm:max-w-[1200px]! sm:max-h-[90vh]",
        )}
        dialogClassName={cn(
          "gap-16x max-sm:h-auto! max-sm:max-h-none! max-sm:overflow-visible!",
          isZoomed && "sm:h-auto! sm:max-h-none! sm:overflow-visible!",
        )}
      >
        <div className="gap-16x flex items-start justify-between sm:items-center">
          <div className="gap-2x flex min-w-0 flex-1 flex-col">
            <h6 className="heading-b6 text-font-default">{title}</h6>
            <p className="body-base text-font-neutral">{subtitle}</p>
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
            {isEdit && isDetailLoading ? (
              <div className="py-48x flex items-center justify-center">
                <Spinner />
              </div>
            ) : isEdit && isError ? (
              <p role="alert">دریافت اطلاعات فاکتور امکان‌پذیر نبود.</p>
            ) : (
              <>
                <FormAccordion
                  title="اطلاعات پایه"
                  defaultOpen
                  className="bg-surface-defaultWhite"
                >
                  <div
                    className={`gap-16x grid grid-cols-1 ${type === "purchase" ? "md:grid-cols-3" : "md:grid-cols-2"}`}
                  >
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
                          validate={validators.required}
                          canSearch
                          portal
                          size="sm"
                        />
                      </ComboboxData>
                      <button
                        type="button"
                        className={`text-font-brand body-base gap-4x flex cursor-pointer items-center ${!canWrite ? "cursor-not-allowed opacity-50" : ""}`}
                        aria-disabled={!canWrite || undefined}
                        onClick={() => {
                          if (!canWrite) {
                            notifyPlanLock?.("accounting");
                            return;
                          }
                          partyFormRef.current.open({
                            defaultRole: INVOICE_PARTY_ROLE[type],
                          });
                        }}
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
                    {type === "purchase" ? (
                      <div className="gap-8x flex flex-col">
                        <RField
                          name="shippingCost"
                          label="هزینه باربری (ریال)"
                          Component={TextInput}
                          placeholder="مبلغ را به ریال وارد کنید"
                          size="sm"
                          number
                        />
                        <RFieldRialTomanHint name="shippingCost" />
                      </div>
                    ) : null}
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
                        planLocked={!canWrite} planFeature="accounting"
                      >
                        تعریف سریع کالا یا خدمت
                      </Button>
                    </div>

                    <AccountingInvoiceItemsTable
                      fields={fields}
                      remove={remove}
                      limitStock={type === "sale"}
                      showCalculator={type === "purchase"}
                    />
                  </div>
                </FormAccordion>

                <FormAccordion
                  title="جزئیات فاکتور"
                  defaultOpen
                  className="bg-surface-defaultWhite"
                >
                  <div className="gap-16x flex flex-col">
                    {type === "sale" ? (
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
                            <div className="gap-8x flex flex-col">
                              <RField
                                name="scaffoldingCost"
                                label="هزینه داربست ( ریال )"
                                Component={TextInput}
                                placeholder="مبلغ را به ریال وارد کنید"
                                number
                                size="sm"
                              />
                              <RFieldRialTomanHint name="scaffoldingCost" />
                            </div>
                            <div className="gap-8x flex flex-col">
                              <RField
                                name="installCost"
                                label="هزینه نصب (ریال)"
                                Component={TextInput}
                                placeholder="مبلغ را به ریال وارد کنید"
                                size="sm"
                                number
                              />
                              <RFieldRialTomanHint name="installCost" />
                            </div>
                            <div className="gap-8x flex flex-col">
                              <RField
                                name="shippingCost"
                                label="هزینه باربری (ریال)"
                                Component={TextInput}
                                placeholder="مبلغ را به ریال وارد کنید"
                                size="sm"
                                number
                              />
                              <RFieldRialTomanHint name="shippingCost" />
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {type === "sale" ? (
                      <div className="gap-8x flex flex-col items-start">
                        <Button
                          iconLeft={<IconAdd />}
                          onPress={() =>
                            consumablesRef.current.open(
                              methods.getValues("consumables"),
                            )
                          }
                          planLocked={!canWrite} planFeature="accounting"
                        >
                          افزودن مواد مصرفی
                        </Button>
                        <p className="heading-6 text-font-default text-right">
                          مواد مصرفی علاوه بر اقلام کالایی فاکتور از انبار کسر
                          می‌شوند.
                        </p>
                      </div>
                    ) : null}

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
                  <div
                    dir="rtl"
                    className="border-border-subtle divide-border-subtle flex flex-col divide-y divide-dashed border-b border-dashed"
                  >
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
                  <div
                    dir="rtl"
                    className="bg-surface-defaultWhite gap-16x p-16x flex items-center justify-between"
                  >
                    <p className="heading-b5 text-font-default">مبلغ نهایی</p>
                    <p className="body-Blg text-font-brand">
                      {amount(finalAmount)}
                    </p>
                  </div>
                  <div className="gap-16x rtl flex w-full flex-col-reverse sm:flex-row sm:justify-end">
                    <Button
                      color="ghost"
                      variant="outlined"
                      className="w-full sm:w-auto"
                      onPress={close}
                    >
                      لغو و بازگشت
                    </Button>
                    <Button
                      type="submit"
                      className="w-full sm:w-auto"
                      isPending={isPending}
                      planLocked={!canWrite} planFeature="accounting"
                    >
                      {submitLabel}
                    </Button>
                  </div>
                </div>
              </>
            )}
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
      <AccountingPartyFormModal
        ref={partyFormRef}
        onCreated={(party) =>
          methods.setValue(
            "customer",
            { id: party.id, label: party.name },
            { shouldDirty: true, shouldValidate: true },
          )
        }
      />
      <AccountingConsumablesModal
        ref={consumablesRef}
        stockBaseByProductId={stockBase}
        lineItemsUsage={lineItemsUsage}
        warehouseByProductId={warehouseByProductId}
        onAssign={(items) => methods.setValue("consumables", items)}
      />
    </>
  );
}

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div dir="rtl" className="gap-16x py-12x flex items-center justify-between">
    <p className="heading-5 text-font-default">{label}</p>
    <p className="body-Bmd text-font-default">{value}</p>
  </div>
);
