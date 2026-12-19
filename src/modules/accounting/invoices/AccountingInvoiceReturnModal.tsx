"use client";

import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

import { IconClose, IconMaximizeSquare } from "icons";
import CustomDatePicker from "st/components/Form/DatePicker/CustomDatePicker";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import ModalFooter from "@/components/modals/ModalFooter";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Button from "st/components/Button";
import RField from "st/components/Form/RField";
import RForm from "st/components/Form/RForm";
import TextInput from "st/components/Form/TextInput";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi, SendApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { useToast } from "st/hooks/useToast";
import { api } from "st/lib/api";
import { useUserStore } from "st/store/user";
import { formatNumber, normalizeDigits } from "st/utils/parser";
import { cn, getTodayYmd, toJalali } from "st/utils/utils";
import {
  INVOICE_TYPE_META,
  invoiceItemName,
  invoiceItemUnit,
  readDecimal,
  type AccountingInvoice,
  type AccountingInvoiceDetail,
  type AccountingInvoiceDetailItem,
} from "./invoices.types";
import TextAreaInput from "st/components/Form/TextAreaInput";

type DetailResponse =
  AccountingInvoiceDetail | { data: AccountingInvoiceDetail };

type FormValues = {
  date: string;
  reason: string;
};

type Props = {
  ref: ModalRefType;
};

const rial = (value: unknown) =>
  value == null || value === ""
    ? "—"
    : `${formatNumber(readDecimal(value), "en")} ریال`;

const unwrapDetail = (response?: DetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
};

const availableQuantity = (item: AccountingInvoiceDetailItem) => {
  if (item.remainingQuantity != null && item.remainingQuantity !== "") {
    return Math.max(readDecimal(item.remainingQuantity), 0);
  }
  return Math.max(
    readDecimal(item.quantity) - readDecimal(item.returnedQuantity),
    0,
  );
};

type ProductRow = { id?: string; name?: string | null };

const productRows = (response: unknown): ProductRow[] => {
  if (!response || typeof response !== "object") return [];
  const record = response as {
    items?: ProductRow[];
    data?: { items?: ProductRow[] } | ProductRow;
  };
  if (Array.isArray(record.items)) return record.items;
  if (
    record.data &&
    "items" in record.data &&
    Array.isArray(record.data.items)
  ) {
    return record.data.items;
  }
  return [];
};

const productRecordName = (response: unknown): string => {
  if (!response || typeof response !== "object") return "";
  const record = response as { name?: unknown; data?: unknown };
  if (typeof record.name === "string" && record.name.trim())
    return record.name.trim();
  if (record.data && record.data !== response)
    return productRecordName(record.data);
  return "";
};

const loadProductNames = async (items: AccountingInvoiceDetailItem[]) => {
  const missingIds = [
    ...new Set(
      items
        .filter((item) => !invoiceItemName(item))
        .map((item) => item.productId),
    ),
  ];
  if (!missingIds.length) return {};

  const names: Record<string, string> = {};
  try {
    const list = await api(GetApi.accountingProducts.url, {
      method: "GET",
      params: { limit: 500 },
    });
    for (const product of productRows(list)) {
      if (product.id && product.name?.trim())
        names[product.id] = product.name.trim();
    }
  } catch {
    // The line name is resolved per product below.
  }

  await Promise.all(
    missingIds
      .filter((id) => !names[id])
      .map(async (id) => {
        try {
          const product = await api(`/accounting/products/${id}`, {
            method: "GET",
          });
          const name = productRecordName(product);
          if (name) names[id] = name;
        } catch {
          // Leave this line without a name.
        }
      }),
  );

  return names;
};

export default function AccountingInvoiceReturnModal({ ref }: Props) {
  const canWrite = useAccountingWrite();
  const methods = useForm<FormValues>({
    defaultValues: { date: getTodayYmd(), reason: "" },
  });
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const workspaceName = useUserStore(
    (state) => state.user?.activeWorkspace?.name ?? "",
  );
  const {
    isOpen,
    setIsOpen,
    close,
    payload: invoice,
  } = useModalController<AccountingInvoice>({
    ref,
    onOpen: () => {
      methods.reset({ date: getTodayYmd(), reason: "" });
      setQuantities({});
      setIsZoomed(false);
    },
  });
  const invoiceId = invoice?.id ?? "";
  const { data, isLoading, isError, refetch } = useApiQuery<DetailResponse>({
    url: GetApi.accountingInvoice.url(invoiceId),
    queryKey: GetApi.accountingInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });
  const detail = unwrapDetail(data);
  const items = useMemo(() => detail?.items ?? [], [detail]);
  const { data: productNames } = useQuery({
    queryKey: [
      "accounting-invoice-return-product-names",
      invoiceId,
      items.map((item) => item.productId).join(","),
    ],
    enabled: isOpen && items.some((item) => !invoiceItemName(item)),
    queryFn: () => loadProductNames(items),
  });
  const invoiceType = detail?.type ?? invoice?.type ?? "sale";
  const isSale = invoiceType === "sale";
  const returnLabel = isSale ? "فروش" : "خرید";
  const partyLabel = isSale ? "خریدار" : "تامین‌کننده";
  const typeMeta = INVOICE_TYPE_META[invoiceType];
  const invoiceNumber = detail?.number || invoice?.number;
  const partyName = detail?.partyName || detail?.personName || "—";
  const invoiceDate = detail?.date || detail?.invoiceDate;
  const { showToast } = useToast();
  const { mutate: createReturn, isPending } = useApiMutation({
    url: SendApi.createAccountingInvoiceReturn(invoiceId),
    successMessage: "برگشت با موفقیت ثبت شد",
    invalidateQueries: [
      GetApi.accountingInvoices.key,
      GetApi.accountingInvoicesSummary.key,
      GetApi.accountingInvoice.key(invoiceId),
      GetApi.accountingInventory.key,
    ],
    onSuccess: () => {
      methods.reset({ date: getTodayYmd(), reason: "" });
      setQuantities({});
    },
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
    else setIsOpen(true);
  };

  const setReturnQuantity = (productId: string, raw: unknown, max: number) => {
    const digits = normalizeDigits(String(raw ?? ""));
    if (!digits) {
      setQuantities((prev) => ({ ...prev, [productId]: "" }));
      return;
    }
    const next = Math.min(Number(digits), max);
    setQuantities((prev) => ({ ...prev, [productId]: String(next) }));
  };

  const handleSubmit = (values: FormValues) => {
    if (isPending || !invoiceId) return;
    const date = values.date.trim().slice(0, 10);
    const description = values.reason.trim();
    if (!date) {
      showToast({
        type: "error",
        content: "تاریخ فاکتور را انتخاب کنید.",
        duration: 3000,
      });
      return;
    }
    if (!description) {
      showToast({
        type: "error",
        content: "علت برگشت را وارد کنید.",
        duration: 3000,
      });
      return;
    }

    const returnItems: { originalInvoiceItemId: string; quantity: number }[] =
      [];
    for (const [index, item] of items.entries()) {
      const rowKey = item.id || `${item.productId}-${index}`;
      const available = availableQuantity(item);
      const quantity = Math.min(
        Number(normalizeDigits(quantities[rowKey] ?? "")) || 0,
        available,
      );
      if (quantity <= 0) continue;
      if (!item.id) {
        showToast({
          type: "error",
          content: "شناسه ردیف فاکتور برای ثبت برگشت موجود نیست.",
          duration: 3000,
        });
        return;
      }
      returnItems.push({ originalInvoiceItemId: item.id, quantity });
    }
    if (!returnItems.length) {
      showToast({
        type: "error",
        content: "مقدار برگشت حداقل یک ردیف را وارد کنید.",
        duration: 3000,
      });
      return;
    }

    createReturn({ date, description, items: returnItems });
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalName={`برگشت از ${returnLabel}`}
      sheetBreakpoints={[]}
      modalClassName="max-sm:h-auto! max-sm:max-h-none! max-sm:min-h-[100dvh] max-sm:w-screen max-sm:max-w-none! max-sm:overflow-visible! max-sm:rounded-none max-sm:p-16x"
      overlayClassName="max-sm:items-start! max-sm:overflow-y-auto!"
      desktopOverlayClassName={isZoomed ? "items-start! overflow-y-auto!" : undefined}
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
          <h6 className="heading-b6 text-font-default">
            {`برگشت از ${returnLabel} (ضایعات)${invoiceNumber ? ` ${invoiceNumber}` : ""}`}
          </h6>
          <p className="body-base text-font-neutral">
            {`اطلاعات مربوط به برگشت از ${returnLabel} این فاکتور را وارد کنید.`}
          </p>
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

      {isLoading ? (
        <div className="py-48x flex items-center justify-center">
          <Spinner />
        </div>
      ) : isError || !detail ? (
        <div className="gap-8x flex flex-col">
          <p role="alert">دریافت اطلاعات فاکتور امکان‌پذیر نبود.</p>
          <Button onPress={() => refetch()}>تلاش دوباره</Button>
        </div>
      ) : (
        <RForm
          methods={methods}
          onSubmit={handleSubmit}
          className="gap-16x flex min-h-0 flex-1 flex-col"
        >
          <div className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto">
            <FormAccordion title="اطلاعات اصلی" defaultOpen>
              <div className="gap-16x grid grid-cols-2 md:grid-cols-5">
                <InfoItem label="میزکار" value={workspaceName || "—"} />
                <InfoItem
                  label="تاریخ"
                  value={invoiceDate ? toJalali(invoiceDate) : "—"}
                />
                <InfoItem label="نوع" value={typeMeta.label} />
                <InfoItem label={partyLabel} value={partyName} />
                <InfoItem
                  label="شماره تماس"
                  value={detail.partyMobile || "—"}
                />
              </div>
            </FormAccordion>

            <FormAccordion title="اقلام فاکتور" defaultOpen>
              <div className="gap-16x flex flex-col">
                <p className="body-base text-font-neutral text-right">
                  مقدار هر ردیف را که می‌خواهید برگشت بدهید وارد کنید؛ صفر یعنی
                  انتخاب نشده. قیمت، سهم تخفیف و مالیات از فاکتور اصلی در سرور
                  محاسبه می‌شود.
                </p>
                <div className="border-border-subtle bg-surface-defaultWhite rounded-12r overflow-x-auto border">
                  <table
                    dir="rtl"
                    className="w-full min-w-[760px] [&_td]:bg-surface-defaultWhite"
                  >
                    <thead>
                      <tr className="bg-surface-brandSubtle border-border-subtle border-b">
                        {[
                          "کالا / خدمت",
                          "واحد",
                          "قیمت اصلی",
                          "مقدار اصلی",
                          "برگشت قبلی",
                          "قابل برگشت",
                          "مقدار این برگشت",
                        ].map((title) => (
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
                      {items.map((item, index) => {
                        const rowKey = item.id || `${item.productId}-${index}`;
                        const original = readDecimal(item.quantity);
                        const previous = readDecimal(item.returnedQuantity);
                        const available = availableQuantity(item);
                        const current = quantities[rowKey] ?? "";
                        const productName =
                          invoiceItemName(item) ||
                          productNames?.[item.productId] ||
                          "—";
                        return (
                          <tr
                            key={rowKey}
                            className="bg-surface-defaultWhite border-border-subtle border-b last:border-b-0"
                          >
                            <td className="body-base text-font-brand bg-surface-defaultWhite p-12x">
                              {productName}
                            </td>
                            <td className="body-base bg-surface-defaultWhite p-12x">
                              {invoiceItemUnit(item) || "—"}
                            </td>
                            <td className="body-base p-12x">
                              {rial(item.unitPrice)}
                            </td>
                            <td className="body-base p-12x">
                              {formatNumber(original, "en")}
                            </td>
                            <td className="body-base p-12x">
                              {formatNumber(previous, "en")}
                            </td>
                            <td className="body-base p-12x">
                              {formatNumber(available, "en")}
                            </td>
                            <td className="p-12x">
                              <TextInput
                                value={current}
                                onChange={(value) =>
                                  setReturnQuantity(rowKey, value, available)
                                }
                                size="sm"
                                aria-label="مقدار این برگشت"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="gap-16x grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)]">
                  <RField
                    name="date"
                    label="تاریخ فاکتور"
                    Component={CustomDatePicker}
                    size="sm"
                  />
                  <RField
                    name="reason"
                    label="علت برگشت"
                    Component={TextAreaInput}
                    placeholder={`دلیل برگشت از ${returnLabel} را وارد کنید`}
                    size="sm"
                  />
                </div>
              </div>
            </FormAccordion>

            <FormAccordion title="سوابق برگشت این فاکتور" defaultOpen>
              {detail.returns?.length ? (
                <div className="gap-12x flex flex-col">
                  {detail.returns.map((record) => (
                    <article
                      key={record.id}
                      className="border-border-subtle bg-surface-defaultWhite rounded-12r gap-8x p-16x flex flex-col border text-right"
                    >
                      <div className="gap-12x flex flex-wrap items-center justify-between">
                        <p className="heading-6 text-font-default">
                          {record.number || "—"}
                        </p>
                        <p className="body-base text-font-neutral">
                          {record.date ? toJalali(record.date) : "—"}
                        </p>
                      </div>
                      <p className="body-base text-font-default">
                        {record.description?.trim() || "—"}
                      </p>
                      <p className="body-base text-font-brand">
                        {rial(record.totalAmount)}
                      </p>
                      {record.items?.map((returnItem, index) => (
                        <p
                          key={`${record.id}-${index}`}
                          className="body-base text-font-default"
                        >
                          {`${returnItem.name || "—"} — ${formatNumber(readDecimal(returnItem.quantity), "en")} ${returnItem.unit || ""} — ${rial(returnItem.totalAmount)}`}
                        </p>
                      ))}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="body-base text-font-neutral text-right">
                  هیچ سند برگشتی ثبت نشده است.
                </p>
              )}
            </FormAccordion>
          </div>
          <ModalFooter
            onOpenChange={handleOpenChange}
            submitButtonText="ثبت برگشت"
            cancelButtonText="لغو و بازگشت"
            isPending={isPending}
            actionsEnd
            planLocked={!canWrite} planFeature="accounting"
          />
        </RForm>
      )}
    </ResponsiveModal>
  );
}

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div className="gap-4x flex flex-col items-start">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-brand">{value}</span>
  </div>
);
