"use client";

import { IconClose, IconMaximizeSquare } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Button from "st/components/Button";
import { GetApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { useUserStore } from "st/store/user";
import AccountingInvoiceAllocatePaymentModal from "./AccountingInvoiceAllocatePaymentModal";
import AccountingInvoiceChequeAllocation from "./AccountingInvoiceChequeAllocation";
import AccountingInvoicePrintSheet, {
  printAccountingInvoice,
} from "./AccountingInvoicePrintSheet";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";
import {
  INVOICE_TYPE_META,
  SHIPPING_PAYER_OPTIONS,
  invoiceItemName,
  invoiceItemUnit,
  readDecimal,
  unwrapAvailableCheques,
  unwrapAvailablePayments,
  type AccountingInvoice,
  type AccountingInvoiceDetail,
  type AccountingInvoiceDetailItem,
  type AccountingInvoiceReturnRecord,
} from "./invoices.types";
import { useAccountingWrite } from "@/modules/dashboard/subscription/useAccountingWrite";

type Props = {
  detail: AccountingInvoiceDetail;
  isZoomed: boolean;
  onToggleZoom: () => void;
  onClose: () => void;
  onReturn?: (invoice: AccountingInvoice) => void;
};

const amount = (value: unknown) => formatNumber(readDecimal(value), "en");

const rial = (value: unknown) => `${amount(value)} ریال`;

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const lineBeforeDiscount = (item: AccountingInvoiceDetailItem) =>
  readDecimal(item.quantity) * readDecimal(item.unitPrice);

const ReturnsHistory = ({
  returns,
}: {
  returns: AccountingInvoiceReturnRecord[];
}) => {
  if (!returns.length) {
    return (
      <p className="body-base text-font-neutral text-right">
        هیچ سند برگشتی ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="gap-12x flex flex-col">
      {returns.map((record) => (
        <article
          key={record.id}
          className="border-border-subtle bg-surface-default rounded-12r gap-12x p-16x flex flex-col border"
        >
          <div className="gap-12x flex flex-wrap items-center justify-between">
            <p className="heading-6 text-font-default">
              {record.number || "—"}
            </p>
            <p className="body-base text-font-neutral">
              {formatDate(record.date)}
            </p>
          </div>
          <p className="body-base text-font-default text-right">
            {record.description?.trim() || "—"}
          </p>
          <p className="body-base text-font-brand text-right">
            {rial(record.totalAmount)}
          </p>
          {record.items?.length ? (
            <ul className="gap-8x flex flex-col">
              {record.items.map((item, index) => (
                <li
                  key={`${record.id}-${index}`}
                  className="body-base text-font-default text-right"
                >
                  {`${item.name || "—"} — ${amount(item.quantity)} ${item.unit || ""} — تخفیف ${amount(item.discountAmount)} — مالیات ${amount(item.taxAmount)} — ${rial(item.totalAmount)}`}
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </div>
  );
};

const SummaryLine = ({ label, value }: { label: string; value: string }) => (
  <div className="gap-16x py-12x flex items-center">
    <p className="heading-5 text-font-default flex-1 text-right">{label}</p>
    <p className="body-Bmd text-font-default flex-1">{value}</p>
  </div>
);

const InfoCell = ({
  label,
  value,
  divided,
}: {
  label: string;
  value: string;
  divided?: boolean;
}) => (
  <div
    className={`gap-8x p-16x flex min-w-0 flex-1 flex-col items-start ${divided ? "border-border-subtle border-l" : ""}`}
  >
    <span className="body-base text-font-neutral w-full text-right">
      {label}
    </span>
    <span className="body-base text-font-brand w-full text-right">{value}</span>
  </div>
);

const stockNote = (item: AccountingInvoiceDetailItem) => {
  const factor = item.stockUnitsPerPurchaseUnit;
  const purchaseUnit = item.purchaseUnit?.trim();
  const stockUnit = invoiceItemUnit(item);
  const factorValue = readDecimal(factor);
  if (!factorValue || !purchaseUnit || !stockUnit || purchaseUnit === stockUnit)
    return null;
  const stored = readDecimal(item.quantity) * factorValue;
  return {
    rule: `هر ${purchaseUnit} = ${formatNumber(factorValue, "en")} ${stockUnit}`,
    stored: `${formatNumber(readDecimal(item.quantity), "en")} ${purchaseUnit} = ${formatNumber(stored, "en")} ${stockUnit}`,
  };
};

export default function AccountingSalePurchaseDetails({
  detail,
  isZoomed,
  onToggleZoom,
  onClose,
  onReturn,
}: Props) {
  const workspaceName = useUserStore(
    (state) => state.user?.activeWorkspace?.name ?? "",
  );
  const isSale = detail.type === "sale";
  const canWrite = useAccountingWrite();
  const invoiceId = detail.id;
  const allocatePaymentRef = useModalRef();
  const allocateChequeRef = useModalRef();
  useApiQuery({
    url: GetApi.accountingInvoiceSettlement.url(invoiceId),
    queryKey: GetApi.accountingInvoiceSettlement.key(invoiceId),
    queryOptions: { enabled: isSale && !!invoiceId },
  });
  const paymentsQuery = useApiQuery({
    url: GetApi.accountingInvoiceAvailablePayments.url(invoiceId),
    queryKey: GetApi.accountingInvoiceAvailablePayments.key(invoiceId),
    queryOptions: { enabled: isSale && !!invoiceId },
  });
  const chequesQuery = useApiQuery({
    url: GetApi.accountingChequesAvailableForInvoice.url(invoiceId),
    queryKey: GetApi.accountingChequesAvailableForInvoice.key(invoiceId),
    queryOptions: { enabled: isSale && !!invoiceId },
  });
  const payments = unwrapAvailablePayments(paymentsQuery.data);
  const cheques = unwrapAvailableCheques(chequesQuery.data);
  const openAllocatePayment = () =>
    allocatePaymentRef.current.open({ invoiceId });
  const openAllocateCheque = () =>
    allocateChequeRef.current.open({ invoiceId });
  const partyLabel = isSale ? "خریدار" : "تامین‌کننده";
  const partyName = detail.partyName || detail.personName || "—";
  const invoiceDate = detail.date || detail.invoiceDate;
  const freightValue = readDecimal(
    isSale ? detail.saleFreightCost : detail.freightAmount,
  );
  const items = detail.items ?? [];
  const materials = detail.materials ?? [];
  const returns = detail.returns ?? [];
  const itemsTotal = items.reduce(
    (sum, item) => sum + lineBeforeDiscount(item),
    0,
  );
  const rowDiscount = items.reduce(
    (sum, item) => sum + readDecimal(item.discountAmount),
    0,
  );
  // Stored document values only — do not recompute VAT from current business settings.
  const discount =
    detail.discountAmount == null
      ? isSale
        ? rowDiscount
        : 0
      : readDecimal(detail.discountAmount);
  const tax =
    detail.taxAmount == null
      ? items.reduce((sum, item) => sum + readDecimal(item.taxAmount), 0)
      : readDecimal(detail.taxAmount);
  const finalAmount = readDecimal(detail.totalAmount ?? detail.finalAmount);
  const returned = returns.reduce(
    (sum, record) => sum + readDecimal(record.totalAmount),
    0,
  );
  const effective = finalAmount - returned;
  const payer =
    SHIPPING_PAYER_OPTIONS.find((option) => option.id === detail.freightPayer)
      ?.label ?? "بدون باربری";

  return (
    <div className="gap-24x print:hidden flex min-h-0 flex-1 flex-col">
      <div className="gap-16x flex items-start justify-between sm:items-center">
        <div className="gap-2x flex min-w-0 flex-1 flex-col text-right">
          <h6 className="heading-b6 text-font-default">
            {`فاکتور ${detail.number || ""}`.trim()}
          </h6>
          <p className="body-base text-font-neutral">
            تمام اطلاعات مربوط به فاکتور را مشاهده کنید.
          </p>
          {detail.isCancelled || detail.status === "cancelled" ? (
            <p className="body-base text-font-error text-right">باطل شده</p>
          ) : null}
        </div>
        <div className="gap-8x flex shrink-0 items-center">
          <Button
            color="ghost"
            className="hidden sm:flex"
            iconLeft={<IconMaximizeSquare />}
            onPress={onToggleZoom}
          >
            {isZoomed ? "کوچک‌نمایی فاکتور" : "بزرگنمایی فاکتور"}
          </Button>
          <Button
            iconLeft={<IconClose />}
            color="ghost"
            onPress={onClose}
            aria-label="بستن"
            shape="rounded"
          />
        </div>
      </div>

      <div className="gap-16x flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row">
        <div className="gap-16x flex min-w-0 flex-1 flex-col">
          <FormAccordion
            title="اطلاعات اصلی"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <div className="bg-surface-default rounded-8r flex flex-col md:flex-row">
              <InfoCell label="میزکار" value={workspaceName || "—"} divided />
              <InfoCell label="تاریخ" value={formatDate(invoiceDate)} divided />
              <InfoCell
                label="نوع"
                value={INVOICE_TYPE_META[detail.type].label}
                divided
              />
              <InfoCell label={partyLabel} value={partyName} divided />
              <InfoCell label="شماره تماس" value={detail.partyMobile || "—"} />
            </div>
          </FormAccordion>

          <FormAccordion title="اقلام فاکتور" defaultOpen>
            <div className="gap-16x flex flex-col">
              {items.length ? (
                items.map((item, index) => {
                  const note = stockNote(item);
                  return (
                    <article
                      key={item.id || `${item.productId}-${index}`}
                      className="border-border-subtle bg-surface-defaultWhite rounded-12r overflow-hidden border"
                    >
                      <div className="border-border-subtle gap-4x p-16x flex flex-col items-end border-b">
                        <p className="body-base text-font-default w-full text-right">
                          {invoiceItemName(item) || "—"}
                        </p>
                        {typeof item.isService === "boolean" ? (
                          <p className="body-base text-font-neutral w-full text-right">
                            {item.isService ? "خدمت" : "کالای انبار"}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-col text-right sm:flex-row">
                        <InfoCell
                          label="تعداد / مقدار"
                          value={amount(item.quantity)}
                        />
                        <InfoCell
                          label="برگشت‌شده"
                          value={amount(item.returnedQuantity)}
                        />
                        <InfoCell
                          label="مانده"
                          value={amount(item.remainingQuantity)}
                        />
                        <InfoCell
                          label="قیمت واحد ـ ریال"
                          value={amount(item.unitPrice)}
                        />
                        <InfoCell
                          label="واحد"
                          value={invoiceItemUnit(item) || "—"}
                        />
                      </div>
                      {note ? (
                        <div className="px-16x">
                          <div className="border-border-brand bg-surface-brandSubtle rounded-12r flex flex-col border sm:flex-row">
                            <div className="gap-8x p-16x flex flex-1 flex-col items-end">
                              <p className="body-base text-font-default">
                                نحوه محاسبه موجودی
                              </p>
                              <p className="body-base text-font-default">
                                {note.rule}
                              </p>
                            </div>
                            <div className="border-border-brand gap-8x p-16x flex flex-1 flex-col items-end sm:border-r">
                              <p className="body-base text-font-default">
                                مقداری که در انبار ثبت خواهد شد
                              </p>
                              <p className="body-base text-font-default">
                                {note.stored}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : null}
                      <div className="p-16x">
                        <div className="border-border-subtle bg-surface-default rounded-12r border">
                          <p className="heading-b6 border-border-subtle p-16x border-b text-right">
                            تخفیف و مالیات این کالا
                          </p>
                          <div className="gap-16x p-16x grid grid-cols-1 text-right sm:grid-cols-2">
                            <div className="gap-8x flex flex-col">
                              <span className="body-base text-font-default">
                                تخفیف ردیف (ریال)
                              </span>
                              <span className="body-base text-font-brand">
                                {rial(item.discountAmount)}
                              </span>
                            </div>
                            <div className="gap-8x flex flex-col">
                              <span className="body-base text-font-default">
                                معاف از مالیات
                              </span>
                              <span className="body-base text-font-brand">
                                {item.isTaxExempt ? "اعمال شده" : "اعمال نشده"}
                              </span>
                            </div>
                            <div className="gap-8x flex flex-col">
                              <span className="body-base text-font-default">
                                مالیات ردیف (ریال)
                              </span>
                              <span className="body-base text-font-brand">
                                {rial(item.taxAmount)}
                              </span>
                            </div>
                            <div className="gap-8x flex flex-col">
                              <span className="body-base text-font-default">
                                نرخ مالیات (٪)
                              </span>
                              <span className="body-base text-font-brand">
                                {amount(item.taxRate)}
                              </span>
                            </div>
                            <div className="gap-8x flex flex-col">
                              <span className="body-base text-font-default">
                                جمع ردیف (ریال)
                              </span>
                              <span className="body-base text-font-brand">
                                {rial(item.lineTotal)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              ) : (
                <p className="body-base text-font-neutral text-right">
                  قلمی ثبت نشده است.
                </p>
              )}
            </div>
          </FormAccordion>

          {materials.length ? (
            <FormAccordion
              title="مواد مصرفی"
              defaultOpen
              className="bg-surface-defaultWhite"
            >
              <div className="gap-12x flex flex-col">
                {materials.map((material) => (
                  <div
                    key={`${material.productId}-${material.quantity}`}
                    className="gap-16x flex flex-col text-right sm:flex-row"
                  >
                    <InfoCell
                      label="کالا"
                      value={
                        material.name ||
                        material.productName ||
                        material.productId
                      }
                    />
                    <InfoCell label="واحد" value={material.unit || "—"} />
                    <InfoCell label="مقدار" value={amount(material.quantity)} />
                    <InfoCell
                      label="بهای واحد (ریال)"
                      value={amount(material.costPerStockUnit)}
                    />
                  </div>
                ))}
              </div>
            </FormAccordion>
          ) : null}

          <FormAccordion
            title="سوابق برگشت"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <ReturnsHistory returns={returns} />
          </FormAccordion>

          <FormAccordion
            title="توضیحات و اطلاعات تکمیلی ( اختیاری )"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <p className="body-base text-font-neutral text-right">
              {detail.description?.trim() || "توضیحی یادداشت نشده است ..."}
            </p>
          </FormAccordion>

          {detail.isCancelled || detail.status === "cancelled" ? (
            <FormAccordion
              title="علت ابطال"
              defaultOpen
              className="bg-surface-defaultWhite"
            >
              <p className="body-base text-font-neutral text-right">
                {detail.cancellationReason?.trim() ||
                  "توضیحی یادداشت نشده است ..."}
              </p>
            </FormAccordion>
          ) : null}

          {isSale ? (
            <FormAccordion
              title="دریافت‌های قبلی قابل تخصیص"
              description="فقط مبلغ مربوط به همین سفارش را انتخاب کنید. اعمال آن موجودی حساب را تغییر نمی‌دهد."
              defaultOpen
            >
              <div className="gap-16x flex flex-col">
                <div className="border-border-subtle bg-surface-defaultWhite rounded-12r overflow-x-auto border">
                  <table dir="rtl" className="w-full min-w-[640px]">
                    <thead>
                      <tr className="bg-surface-brandSubtle border-border-subtle border-b">
                        {[
                          "تاریخ",
                          "حساب / توضیحات",
                          "مبلغ اصلی",
                          "مانده قابل تخصیص",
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
                      {paymentsQuery.isLoading ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="body-base text-font-neutral py-24x text-center"
                          >
                            در حال دریافت...
                          </td>
                        </tr>
                      ) : paymentsQuery.isError ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="body-base text-font-default py-24x text-center"
                          >
                            دریافت فهرست ممکن نبود.
                          </td>
                        </tr>
                      ) : payments.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="body-base text-font-default py-24x text-center"
                          >
                            مبلغ تخصیص‌نیافته‌ای وجود ندارد.
                          </td>
                        </tr>
                      ) : (
                        payments.map((payment) => {
                          const description = payment.description?.trim();
                          const account = payment.accountName?.trim() || "—";
                          return (
                            <tr
                              key={payment.paymentId}
                              className="border-border-subtle border-b last:border-b-0"
                            >
                              <td className="body-base text-font-default p-12x text-right">
                                {formatDate(payment.date)}
                              </td>
                              <td className="body-base text-font-default p-12x text-right">
                                {description
                                  ? `${account} / ${description}`
                                  : account}
                              </td>
                              <td className="body-base text-font-default p-12x text-right">
                                {rial(payment.amount)}
                              </td>
                              <td className="body-base text-font-default p-12x text-right">
                                {rial(payment.availableAmount)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <Button
                  className="self-end"
                  onPress={openAllocatePayment}
                  planLocked={!canWrite} planFeature="accounting"
                >
                  تخصیص به فاکتور
                </Button>
              </div>
            </FormAccordion>
          ) : null}

          {isSale ? (
            <section className="border-border-subtle bg-surface-defaultWhite rounded-12r px-24x py-8x border">
              <div className="gap-8x py-16x flex flex-col text-right">
                <h6 className="heading-b5 text-font-default">
                  تخصیص چک به فاکتور
                </h6>
                <p className="body-base text-font-neutral">
                  چک‌های در انتظارِ همین شخص که هنوز به هیچ فاکتوری تخصیص داده
                  نشده‌اند را انتخاب کنید. پس از تخصیص، چک از این فهرست حذف
                  می‌شود و مانده فاکتور به‌روزرسانی خواهد شد؛ موجودی بانک یا
                  صندوق تغییری نمی‌کند.
                </p>
                {chequesQuery.isLoading ? (
                  <p className="body-base text-font-neutral">در حال دریافت...</p>
                ) : chequesQuery.isError ? (
                  <p className="body-base text-font-default" role="alert">
                    دریافت چک‌های قابل تخصیص ممکن نبود.
                  </p>
                ) : cheques.length === 0 ? (
                  <p className="body-base text-font-neutral">
                    چک قابل تخصیصی برای این شخص وجود ندارد.
                  </p>
                ) : null}
                <Button
                  className="self-end"
                  onPress={openAllocateCheque}
                  planLocked={!canWrite} planFeature="accounting"
                >
                  اعمال چک به فاکتور
                </Button>
              </div>
            </section>
          ) : null}
        </div>

        <div className="gap-16x flex w-full flex-col lg:w-[400px] lg:shrink-0">
          <FormAccordion title="فاکتور نهایی" defaultOpen>
            <div className="border-border-subtle flex flex-col border-b border-dashed">
              <SummaryLine label="جمع اقلام" value={amount(itemsTotal)} />
              <SummaryLine
                label="هزینه داربست ( ریال )"
                value={amount(detail.scaffoldingCost)}
              />
              <SummaryLine
                label="هزینه نصب ( ریال )"
                value={amount(detail.installationCost)}
              />
              <SummaryLine label="تخفیف کلی" value={rial(discount)} />
              <SummaryLine label="مالیات بر ارزش افزوده" value={rial(tax)} />
              <SummaryLine label="پرداخت کننده باربری" value={payer} />
              <SummaryLine
                label="هزینه باربری ( ریال )"
                value={amount(freightValue)}
              />
            </div>
            <div className="bg-surface-defaultWhite gap-16x p-16x flex items-center">
              <p className="heading-b5 text-font-default flex-1 text-right">
                مبلغ نهایی
              </p>
              <p className="body-Blg text-font-brand flex-1">
                {amount(finalAmount)}
              </p>
            </div>
            <p className="body-base text-font-default py-12x text-right">
              جمع نمایش‌داده‌شده پیش‌نمایش است؛ مبلغ قطعی هنگام ثبت در سرور
              محاسبه می‌شود.
            </p>
            <div className="gap-16x flex">
              <Button
                variant="outlined"
                color="primary"
                className="flex-1"
                onPress={() => printAccountingInvoice(detail.number)}
              >
                چاپ فاکتور
              </Button>
              <Button
                className="flex-1"
                planLocked={!canWrite} planFeature="accounting"
                onPress={() =>
                  onReturn?.({
                    id: detail.id,
                    number: detail.number || "",
                    type: detail.type === "purchase" ? "purchase" : "sale",
                    status: detail.isCancelled
                      ? "cancelled"
                      : detail.status || "active",
                  })
                }
              >
                ثبت برگشت / سوابق
              </Button>
            </div>
          </FormAccordion>

          {isSale ? (
          <FormAccordion
            title="دریافت‌های قبلی قابل تخصیص"
            defaultOpen
            className="bg-surface-defaultWhite"
          >
            <div className="border-border-subtle flex flex-col border-b border-dashed">
              <SummaryLine
                label="مبلغ مؤثر پس از برگشت"
                value={amount(effective)}
              />
              <SummaryLine label="جمع برگشت" value={rial(returned)} />
            </div>
            <div className="bg-surface-default gap-16x p-16x flex items-center">
              <p className="heading-b5 text-font-default flex-1 text-right">
                مبلغ نهایی
              </p>
              <p className="body-Blg text-font-brand flex-1">
                {amount(finalAmount)}
              </p>
            </div>
            <p className="body-base text-font-default py-12x text-right">
              جمع نمایش‌داده‌شده پیش‌نمایش است؛ مبلغ قطعی هنگام ثبت در سرور
              محاسبه می‌شود.
            </p>
          </FormAccordion>
          ) : null}

          <section className="bg-surface-default gap-16x rounded-12r p-24x flex flex-col">
            <div className="border-border-subtle bg-surface-defaultWhite gap-16x rounded-8r p-16x flex flex-col border">
              <p className="heading-b6 text-font-default text-right">
                مهر و امضای فروشنده
              </p>
              <div className="border-border-subtle bg-surface-default rounded-8r px-16x py-24x border border-dashed text-center">
                <p className="body-base text-font-default">محل مهر و امضا</p>
              </div>
            </div>
            <div className="border-border-subtle bg-surface-defaultWhite gap-16x rounded-8r p-16x flex flex-col border">
              <p className="heading-b6 text-font-default text-right">
                امضای خریدار
              </p>
              <div className="border-border-subtle bg-surface-default rounded-8r px-16x py-24x border border-dashed text-center">
                <p className="body-base text-font-default">محل امضا</p>
              </div>
            </div>
          </section>
        </div>
      </div>
      {isSale ? (
        <>
          <AccountingInvoiceAllocatePaymentModal ref={allocatePaymentRef} />
          <AccountingInvoiceChequeAllocation ref={allocateChequeRef} />
        </>
      ) : null}
      <AccountingInvoicePrintSheet
        detail={detail}
        workspaceName={workspaceName}
      />
    </div>
  );
}
