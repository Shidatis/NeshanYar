"use client";

import ModalHeader from "@/components/modals/ModalHeader";
import { useState, type ReactNode } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import Spinner from "st/components/Spinner";
import { GetApi } from "st/constants/api";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import AccountingSalePurchaseDetails from "./AccountingSalePurchaseDetails";
import {
  INVOICE_STATUS_META,
  INVOICE_TYPE_META,
  SHIPPING_PAYER_OPTIONS,
  invoiceItemName,
  readDecimal,
  type AccountingInvoice,
  type AccountingInvoiceDetail,
} from "./invoices.types";

type DetailResponse =
  | AccountingInvoiceDetail
  | { data: AccountingInvoiceDetail };

type Props = {
  ref: ModalRefType;
  onReturn?: (invoice: AccountingInvoice) => void;
};

const isTradeInvoice = (type?: string | null) =>
  type === "sale" || type === "purchase";

const rial = (value: unknown) =>
  value == null || value === ""
    ? "—"
    : `${formatNumber(readDecimal(value), "en")} ریال`;

const formatDate = (value?: string | null) => (value ? toJalali(value) : "—");

const unwrapDetail = (response?: DetailResponse | null) => {
  if (!response) return null;
  return "data" in response ? response.data : response;
};

const payerLabel = (payer?: string | null) =>
  SHIPPING_PAYER_OPTIONS.find((option) => option.id === payer)?.label ??
  payer ??
  "—";

const DetailItem = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <div className="gap-4x flex min-w-0 flex-col">
    <span className="body-base text-font-neutral">{label}</span>
    <div className="body-base text-font-default min-w-0">{children}</div>
  </div>
);

export default function AccountingInvoiceDetailsModal({ ref, onReturn }: Props) {
  const [isZoomed, setIsZoomed] = useState(false);
  const { isOpen, close, payload: invoice } = useModalController<AccountingInvoice>({
    ref,
    onOpen: () => setIsZoomed(false),
  });
  const invoiceId = invoice?.id ?? "";

  const { data, isLoading, isError, refetch } = useApiQuery<DetailResponse>({
    url: GetApi.accountingInvoice.url(invoiceId),
    queryKey: GetApi.accountingInvoice.key(invoiceId),
    queryOptions: { enabled: isOpen && !!invoiceId },
  });

  const detail = unwrapDetail(data);
  const typeMeta = detail ? INVOICE_TYPE_META[detail.type] : null;
  const isCancelled =
    detail?.isCancelled === true || detail?.status === "cancelled";
  const statusMeta = isCancelled
    ? INVOICE_STATUS_META.cancelled
    : INVOICE_STATUS_META.active;
  const partyName = detail?.partyName || detail?.personName || "—";
  const invoiceDate = detail?.date || detail?.invoiceDate;
  const finalAmount = detail?.totalAmount ?? detail?.finalAmount;
  const trade = isTradeInvoice(detail?.type ?? invoice?.type);

  const handleOpenChange = (open: boolean) => {
    if (!open) close();
  };

  if (trade) {
    return (
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        modalName="جزئیات فاکتور"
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
        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">دریافت جزئیات فاکتور امکان‌پذیر نبود.</p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
            <Button color="ghost" onPress={close}>
              بستن
            </Button>
          </div>
        ) : (
          <AccountingSalePurchaseDetails
            detail={detail}
            isZoomed={isZoomed}
            onToggleZoom={() => setIsZoomed((value) => !value)}
            onClose={close}
            onReturn={onReturn}
          />
        )}
      </ResponsiveModal>
    );
  }

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      modalClassName="max-w-[800px]"
      modalName="accounting-invoice-details"
    >
      <div className="gap-24x flex flex-col">
        <ModalHeader
          title="جزئیات فاکتور"
          description={
            detail?.number ? `شماره فاکتور: ${detail.number}` : "مشاهده فاکتور"
          }
          onOpenChange={handleOpenChange}
        />

        {isLoading ? (
          <div className="py-48x flex items-center justify-center">
            <Spinner />
          </div>
        ) : isError || !detail ? (
          <div className="gap-8x flex flex-col">
            <p role="alert">دریافت جزئیات فاکتور امکان‌پذیر نبود.</p>
            <Button onPress={() => refetch()}>تلاش دوباره</Button>
            <Button color="ghost" onPress={close}>
              بستن
            </Button>
          </div>
        ) : (
          <>
            <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
              <DetailItem label="نوع">
                {typeMeta ? (
                  <Badge variant="outlined" size="sm" color={typeMeta.color}>
                    {typeMeta.label}
                  </Badge>
                ) : (
                  "—"
                )}
              </DetailItem>
              <DetailItem label="وضعیت">
                <Badge variant="filled" size="sm" color={statusMeta.color}>
                  {statusMeta.label}
                </Badge>
              </DetailItem>
              <DetailItem label="تاریخ فاکتور">{formatDate(invoiceDate)}</DetailItem>
              <DetailItem label="شخص">{partyName}</DetailItem>
              <DetailItem label="مبلغ نهایی">{rial(finalAmount)}</DetailItem>
              <DetailItem label="تخفیف کلی">
                {rial(detail.discountAmount)}
              </DetailItem>
            </div>

            <section className="gap-8x flex flex-col">
              <h6 className="heading-6 text-font-default">اقلام فاکتور</h6>
              {detail.items?.length ? (
                <div className="border-border-subtle rounded-12r overflow-hidden border">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-surface-defaultWhite border-border-subtle border-b">
                        <th className="heading-6 text-font-default p-12x text-right font-medium">
                          کالا یا خدمت
                        </th>
                        <th className="heading-6 text-font-default p-12x text-right font-medium">
                          تعداد
                        </th>
                        <th className="heading-6 text-font-default p-12x text-right font-medium">
                          قیمت واحد
                        </th>
                        <th className="heading-6 text-font-default p-12x text-right font-medium">
                          تخفیف
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.items.map((item) => (
                        <tr
                          key={item.productId}
                          className="border-border-subtle border-b last:border-b-0"
                        >
                          <td className="body-base text-font-brand p-12x text-right">
                            {invoiceItemName(item) || item.productId}
                            {item.isTaxExempt ? " (معاف از مالیات)" : ""}
                          </td>
                          <td className="body-base p-12x text-right">
                            {formatNumber(item.quantity, "en")}
                            {item.unit ? ` ${item.unit}` : ""}
                          </td>
                          <td className="body-base p-12x text-right">
                            {rial(item.unitPrice)}
                          </td>
                          <td className="body-base p-12x text-right">
                            {rial(item.discountAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="body-base text-font-neutral">قلمی ثبت نشده است.</p>
              )}
            </section>

            <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
              <DetailItem label="هزینه داربست">
                {rial(detail.scaffoldingCost)}
              </DetailItem>
              <DetailItem label="هزینه نصب">
                {rial(detail.installationCost)}
              </DetailItem>
              <DetailItem label="باربری فروش">
                {rial(detail.saleFreightCost)}
              </DetailItem>
              <DetailItem label="باربری خرید">
                {`${rial(detail.freightAmount)} — ${payerLabel(detail.freightPayer)}`}
              </DetailItem>
            </div>

            <section className="gap-8x flex flex-col">
              <h6 className="heading-6 text-font-default">مواد مصرفی</h6>
              {detail.materials?.length ? (
                <ul className="gap-8x flex flex-col">
                  {detail.materials.map((material) => (
                    <li
                      key={`${material.productId}-${material.quantity}`}
                      className="body-base text-font-default"
                    >
                      {`${material.name || material.productName || material.productId} — ${formatNumber(readDecimal(material.quantity), "en")}${material.unit ? ` ${material.unit}` : ""}${material.costPerStockUnit == null ? "" : ` — بهای واحد ${rial(material.costPerStockUnit)}`}`}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="body-base text-font-neutral">
                  ماده مصرفی ثبت نشده است.
                </p>
              )}
            </section>

            <DetailItem label="توضیحات">
              {detail.description?.trim() || "—"}
            </DetailItem>

            {isCancelled ? (
              <DetailItem label="علت ابطال">
                {detail.cancellationReason?.trim() || "—"}
              </DetailItem>
            ) : null}

            <Button color="ghost" className="w-full" onPress={close}>
              بستن
            </Button>
          </>
        )}
      </div>
    </ResponsiveModal>
  );
}
