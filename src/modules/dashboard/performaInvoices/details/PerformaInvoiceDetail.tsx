"use client";

import PhoneLink from "@/components/PhoneLink";
import PricingResultModal from "@/modules/dashboard/pricing/form/result/PricingResultModal";
import {
  canShowProductPricing,
  toPricingResultView,
  type PricingResultView,
} from "@/modules/dashboard/pricing/form/result/toPricingResultView";
import { IconAdd, IconPlain, IconTarget, IconUser } from "icons";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import ProformaStatusBadge from "../ProformaStatusBadge";
import Button from "st/components/Button";
import {
  Column,
  MobileComponentType,
  TableResponsiveOffline,
} from "st/components/Table";
import { GetApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import {
  unwrapProformaDetail,
  type ProformaDetailResponse,
} from "../proforma.types";
import { toDetailData, type PerformaInvoiceItemRow } from "./detailData";
import { isProformaProductItem } from "./productItem";
import BackButton from "st/components/BackButton";
import {
  RETURN_TO_PARAM,
  readReturnTo,
  withReturnTo,
} from "@/modules/dashboard/returnTo";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useModalRef } from "st/hooks/ModalRef";
import SendProformaConfirmModal from "./SendProformaConfirmModal";

const formHref =
  typeof AllTab.performaInvoicesForm.link === "string"
    ? AllTab.performaInvoicesForm.link
    : "/dashboard/performa-invoices/form";

const toman = (value: number) => `${formatNumber(value)} تومان`;

const SummaryChip = ({ label, value }: { label: string; value: string }) => (
  <div className="bg-surface-default rounded-8r p-12x gap-4x flex min-w-0 flex-1 flex-col">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-default truncate" title={value}>
      {value}
    </span>
  </div>
);

const InfoCard = ({
  title,
  children,
  footer,
  className,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "border-border-subtle bg-surface-defaultWhite rounded-12r flex flex-col overflow-hidden border",
      className,
    )}
  >
    <div className="p-16x gap-16x flex flex-1 flex-col">
      <h6 className="heading-b6 text-font-default">{title}</h6>
      {children}
    </div>
    {footer ? (
      <div className="border-border-subtle p-16x border-t border-dashed">
        {footer}
      </div>
    ) : null}
  </div>
);

const PerformaItemMobileCard = ({
  item,
  itemActions,
}: MobileComponentType<
  PerformaInvoiceItemRow,
  { onViewPricing: (row: PerformaInvoiceItemRow) => void }
>) => (
  <div className="border-border-subtle rounded-16r overflow-hidden border">
    <div className="bg-surface-brandSubtle p-16x gap-2x flex flex-col">
      <span className="body-base text-font-brand">{item.description}</span>
      {item.descriptionSub ? (
        <span className="caption-md text-font-neutral">
          {item.descriptionSub}
        </span>
      ) : null}
    </div>

    <div className="bg-surface-defaultWhite p-16x gap-12x flex flex-col">
      <div className="gap-16x flex">
        <div className="gap-4x flex min-w-0 flex-1 flex-col">
          <span className="body-base text-font-neutral">تعداد</span>
          <span className="body-base text-font-brand">
            {String(item.quantity)}
          </span>
        </div>
        <div className="gap-4x flex min-w-0 flex-1 flex-col">
          <span className="body-base text-font-neutral">مبلغ واحد</span>
          <span className="body-base text-font-brand">
            {toman(item.unitPrice)}
          </span>
        </div>
      </div>

      <div className="border-border-subtle border-t" />

      <div className="gap-8x flex flex-col">
        <span className="body-base text-font-neutral">مبلغ کل</span>
        <span className="body-base text-font-brand">
          {toman(item.totalPrice)}
        </span>
      </div>

      {isProformaProductItem(item.kind) ? (
        <div className="flex justify-end">
          <Button
            color="ghost"
            variant="outlined"
            size="sm"
            // className="size-8"
            iconOnly
            aria-label="مشاهده جزئیات قیمت"
            isDisabled={!canShowProductPricing(item)}
            onPress={() => itemActions?.onViewPricing(item)}
          >
            ریزهزینه‌ها
          </Button>
        </div>
      ) : null}
    </div>
  </div>
);

const PerformaInvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = readReturnTo(searchParams.get(RETURN_TO_PARAM));
  const backHref = returnTo ?? AllTab.performaInvoices.link;
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const sendConfirmRef = useModalRef();

  const [pricingResult, setPricingResult] = useState<PricingResultView | null>(
    null,
  );
  const [pricingOpen, setPricingOpen] = useState(false);

  const viewProductPricing = (row: PerformaInvoiceItemRow) => {
    if (!isProformaProductItem(row.kind)) return;
    const view = toPricingResultView(row);
    if (!view) return;
    setPricingResult(view);
    setPricingOpen(true);
  };

  const { data, isLoading, isError } = useApiQuery<ProformaDetailResponse>({
    url: id ? GetApi.proforma.url(id) : "",
    queryKey: id ? GetApi.proforma.key(id) : ["/proformas"],
    queryOptions: { enabled: Boolean(id) },
  });
  const detail = unwrapProformaDetail(data);

  const handleSend = () => {
    if (!detail) return;
    sendConfirmRef.current.open({
      id: detail.id,
      customerName: detail.customer?.fullName ?? "",
      customerPhone: detail.customer?.primaryPhone ?? "",
    });
  };

  if (isLoading && !detail) {
    return (
      <div className="p-16x">
        <p className="body-base text-font-neutral">در حال بارگذاری...</p>
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <p className="body-base">پیش‌فاکتور یافت نشد.</p>
        <BackButton fallbackHref={backHref} preferFallback />
      </div>
    );
  }

  const invoice = toDetailData(detail);

  const editHref = withReturnTo(
    `${formHref}?id=${encodeURIComponent(invoice.id)}`,
    returnTo,
  );
  const goToEdit = () => router.push(editHref);

  const itemColumns: Column<PerformaInvoiceItemRow>[] = [
    {
      field: "description",
      title: "شرح",
      render: ({ rowData }) => (
        <div className="gap-2x flex min-w-0 flex-col">
          <span className="body-base text-font-brand">
            {rowData.description}
          </span>
          {rowData.descriptionSub ? (
            <span className="caption-md text-font-neutral">
              {rowData.descriptionSub}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      field: "quantity",
      title: "تعداد",
      width: 90,
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "unitPrice",
      title: "مبلغ واحد",
      render: ({ value }) => (
        <span className="text-font-brand">{toman(Number(value ?? 0))}</span>
      ),
    },
    {
      field: "totalPrice",
      title: "مبلغ کل",
      render: ({ value }) => (
        <span className="text-font-brand">{toman(Number(value ?? 0))}</span>
      ),
    },
    {
      field: "viewPricing",
      title: "",
      width: 130,
      render: ({ rowData }) =>
        isProformaProductItem(rowData.kind) ? (
          // <div className="flex w-full justify-end">
          <Button
            color="ghost"
            variant="outlined"
            size="sm"
            // className="size-8"
            iconOnly
            aria-label="مشاهده جزئیات قیمت"
            isDisabled={!canShowProductPricing(rowData)}
            onPress={() => viewProductPricing(rowData)}
          >
            ریزهزینه‌ها
          </Button>
        ) : // </div>
        null,
    },
  ];

  // همیشه به returnTo یا لیست پیش‌فاکتورها؛ نه history (مثلاً صفحه قیمت‌گذاری)
  const backButton = <BackButton fallbackHref={backHref} preferFallback />;

  const editButton = (
    <Button
      className="w-full sm:w-auto"
      onPress={goToEdit}
      planLocked={!canWriteCrm} planFeature="crm"
    >
      ویرایش پیش‌فاکتور
    </Button>
  );

  const summaryChips = (
    <div className="gap-8x sm:gap-16x flex flex-col sm:flex-row">
      <SummaryChip label="مشتری" value={invoice.customerName} />
      <SummaryChip label="فرصت فروش" value={invoice.saleOpTitle} />
      <SummaryChip label="مالک فرصت" value={invoice.ownerName} />
    </div>
  );

  const statusCard = (
    <InfoCard
      title="وضعیت و اقدام بعدی"
      footer={
        <Button
          color="ghost"
          variant="outlined"
          className="w-full"
          iconLeft={<IconPlain />}
          onPress={handleSend}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          ارسال پیش‌فاکتور برای مشتری
        </Button>
      }
    >
      <div className="gap-12x flex flex-col">
        <ProformaStatusBadge
          status={invoice.status}
          label={invoice.statusLabel}
        />
        <p className="body-base text-font-neutral">{invoice.sendHint}</p>
        <p className="body-base text-font-neutral">
          با ارسال، لینک مشاهده پیش‌فاکتور با پیامک به شماره مشتری فرستاده
          می‌شود. مشتری می‌تواند از همان لینک پیش‌فاکتور را ببیند و در صورت
          تأیید، آن را تأیید کند. ارسال دوباره، پیامک را تکرار می‌کند.
        </p>
      </div>
    </InfoCard>
  );

  const customerCard = (
    <InfoCard
      title="اطلاعات مشتری"
      footer={
        <Button
          color="ghost"
          variant="outlined"
          className="w-full"
          iconLeft={<IconUser />}
          onPress={() => {
            if (invoice.customerId) {
              router.push(
                typeof AllTab.customers.link === "string"
                  ? `${AllTab.customers.link}/${invoice.customerId}`
                  : "/dashboard/customers",
              );
            }
          }}
        >
          مشاهده پروفایل مشتری
        </Button>
      }
    >
      <div className="gap-4x flex flex-col">
        <span className="body-base text-font-default">
          {invoice.customerFullName}
        </span>
        <span className="body-base text-font-neutral">
          <PhoneLink phone={invoice.customerPhone} />
        </span>
      </div>
    </InfoCard>
  );

  const saleOpCard = (
    <InfoCard
      title="ارتباط با فرصت فروش"
      footer={
        <Button
          color="ghost"
          variant="outlined"
          className="w-full"
          iconLeft={<IconTarget />}
          onPress={() => {
            if (invoice.saleOpId) {
              const link = AllTab.opportunityDetail.link;
              router.push(
                typeof link === "function"
                  ? link(invoice.saleOpId)
                  : "/dashboard/opportunity",
              );
            }
          }}
        >
          مشاهده فرصت فروش
        </Button>
      }
    >
      <div className="gap-12x flex flex-col">
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">فرصت</span>
          <span className="body-base text-font-default text-end">
            {invoice.saleOpTitle}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">مرحله</span>
          <span className="body-base text-font-default">
            {invoice.saleOpStage}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">ارزش فرصت</span>
          <span className="body-base text-font-default">
            {toman(invoice.saleOpValue)}
          </span>
        </div>
      </div>
    </InfoCard>
  );

  const paymentCard = (
    <InfoCard title="شرایط پرداخت">
      <div className="gap-12x flex flex-col">
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">پیش پرداخت</span>
          <span className="body-base text-font-default">
            {String(invoice.paymentAdvancePercent)}٪
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">باقیمانده</span>
          <span className="body-base text-font-default">
            {String(invoice.paymentRemainPercent)}٪
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="body-base text-font-neutral">اعتبار</span>
          <span className="body-base text-font-default">
            {String(invoice.validityDays)} روز
          </span>
        </div>
      </div>
    </InfoCard>
  );

  const itemsSection = (
    <div className="border-border-subtle bg-surface-defaultWhite rounded-12r gap-16x p-16x flex flex-col border">
      <div className="gap-12x flex flex-col justify-between sm:flex-row sm:items-start">
        <div className="gap-2x flex flex-col">
          <h6 className="heading-b6 text-font-default">اقلام پیش‌فاکتور</h6>
          <span className="body-base text-font-neutral">
            نسخه فعلی پیش‌فاکتور
          </span>
        </div>
        <div className="gap-8x flex w-full flex-col sm:w-auto sm:flex-row">
          <Button
            color="ghost"
            variant="outlined"
            iconLeft={<IconAdd />}
            className="w-full sm:w-auto"
            onPress={goToEdit}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            افزودن ملزومات - خدمات
          </Button>
          <Button
            color="secondary"
            className="w-full sm:w-auto"
            onPress={() =>
              router.push(
                withReturnTo(
                  `/dashboard/pricing?source=performa&id=${encodeURIComponent(invoice.id)}`,
                  returnTo,
                ),
              )
            }
          >
            قیمت‌گذاری محصول
          </Button>
        </div>
      </div>

      <TableResponsiveOffline
        onRowClick={viewProductPricing}
        canClickRow={(row) =>
          isProformaProductItem(row.kind) && canShowProductPricing(row)
        }
        columns={itemColumns}
        data={invoice.items}
        rowKey="id"
        selectionMode="none"
        variant="primary"
        MobileComponent={PerformaItemMobileCard}
        mobileActions={{ onViewPricing: viewProductPricing }}
        className="min-w-0"
        emptyState={{
          title: "هنوز قلمی ثبت نشده",
          subtitle:
            "با افزودن ملزومات یا قیمت‌گذاری، اقلام اینجا دیده می‌شوند.",
        }}
      />

      <div className="bg-surface-default rounded-8r p-16x gap-12x flex flex-col">
        <div className="gap-8x flex items-center justify-between">
          <span className="heading-6 text-font-default">
            مجموع قیمت محصولات
          </span>
          <span className="body-base text-font-default">
            {toman(invoice.itemsSubtotal)}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="heading-6 text-font-default">تخفیف</span>
          <span className="body-base text-font-default">
            {toman(invoice.discount)}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="heading-6 text-font-default">
            مالیات / هزینه اضافی
          </span>
          <span className="body-base text-font-default">
            {toman(invoice.extraCosts)}
          </span>
        </div>
        <div className="gap-8x flex items-center justify-between">
          <span className="heading-b6 text-font-default">مبلغ نهایی</span>
          <span className="body-base text-font-default">
            {toman(invoice.finalAmount)}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="gap-16x px-16x pt-16x mb-16x flex flex-col md:pt-0">
      <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
        {backButton}
      </div>

      {/* Header + summary chips — one card matching Figma */}
      <div className="border-border-subtle bg-surface-defaultWhite rounded-12r gap-16x p-16x flex flex-col border">
        <div className="gap-16x flex flex-col justify-between xl:flex-row xl:items-start">
          <div className="gap-12x flex min-w-0 flex-1 flex-col">
            <h5 className="heading-b5 text-font-default truncate">
              پیش‌فاکتور #{invoice.code}
            </h5>
            <p className="body-base text-font-neutral">
              مدیریت، ارسال و پیگیری پیش‌فاکتورهای مرتبط با مشتریان و فرصت‌های
              فروش
            </p>
            <div className="sm:hidden">{editButton}</div>
          </div>

          <div className="gap-8x hidden shrink-0 flex-wrap items-center sm:flex">
            {editButton}
            {backButton}
          </div>
        </div>

        <div className="border-border-subtle border-t sm:border-0" />
        {summaryChips}
      </div>

      <div className="gap-16x flex flex-col xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <aside className="gap-16x grid grid-cols-1 md:grid-cols-2 xl:col-start-2 xl:grid-cols-1">
          {statusCard}
          {customerCard}
          {saleOpCard}
          {paymentCard}
        </aside>
        <section className="xl:col-start-1 xl:row-start-1">
          {itemsSection}
        </section>
      </div>

      <PricingResultModal
        isOpen={pricingOpen}
        onClose={() => setPricingOpen(false)}
        result={pricingResult}
      />
      <SendProformaConfirmModal ref={sendConfirmRef} />
    </div>
  );
};

export default PerformaInvoiceDetail;
