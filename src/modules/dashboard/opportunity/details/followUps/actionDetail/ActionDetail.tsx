"use client";

import PhoneLink from "@/components/PhoneLink";
import ModalHeader from "@/components/modals/ModalHeader";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import {
  useSalesOpAction,
  useSalesOpportunityDetail,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import {
  IconArrowLeft,
  IconBillList,
  IconChatLine,
  IconEye,
  IconTarget,
  IconUser,
} from "icons";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import FaqItem from "st/components/Accordion/FaqItem";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import {
  Column,
  MobileCardConfig,
  TableResponsiveOffline,
} from "st/components/Table";
import { AllTab } from "st/constants/tabular";
import { useSmartBack } from "st/hooks/useSmartBack";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import {
  MOCK_ACTION_DETAIL_EXTRAS,
  type ActionHistoryRow,
} from "./actionDetailMock";

const formatDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  const parts = toJalali(iso, true, true);
  return typeof parts === "string" ? parts : `${parts.date}، ${parts.time}`;
};

const InfoCard = ({
  title,
  icon,
  children,
  footer,
  className,
}: {
  title: string;
  icon?: ReactNode;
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
      <div className="gap-8x flex items-center">
        {icon}
        <h6 className="heading-b6 text-font-default">{title}</h6>
      </div>
      {children}
    </div>
    {footer ? (
      <div className="border-border-subtle p-16x border-t border-dashed">
        {footer}
      </div>
    ) : null}
  </div>
);

const InfoRow = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-8x flex items-center justify-between">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-default text-end">{value}</span>
  </div>
);

const InfoField = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="gap-8x flex min-w-0 flex-col">
    <span className="body-base text-font-neutral">{label}</span>
    <span className="body-base text-font-default">{value}</span>
  </div>
);

const ActionDetail = () => {
  const { id, actionId } = useParams<{ id: string; actionId: string }>();
  const router = useRouter();
  const opportunityHref = AllTab.opportunityDetail.link(id);
  const goBack = useSmartBack(opportunityHref);

  const { action, isLoading, isError } = useSalesOpAction(id, actionId);
  const { detail: opportunity } = useSalesOpportunityDetail(id);
  const extras = MOCK_ACTION_DETAIL_EXTRAS;

  const [historyItem, setHistoryItem] = useState<ActionHistoryRow | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const openHistory = (row: ActionHistoryRow) => {
    setHistoryItem(row);
    setIsHistoryOpen(true);
  };

  const backButton = (
    <Button
      color="ghost"
      className="bg-surface-default w-full sm:w-auto"
      iconLeft={<IconArrowLeft />}
      onPress={goBack}
    >
      بازگشت
    </Button>
  );

  if (isLoading && !action) {
    return (
      <div className="p-16x gap-16x flex flex-col">
        <p className="body-base text-font-neutral">در حال بارگذاری...</p>
      </div>
    );
  }

  if (isError || !action) {
    return (
      <div className="p-16x gap-16x flex flex-col items-start">
        <p className="body-base">اقدام یافت نشد.</p>
        {backButton}
      </div>
    );
  }

  const actionType = getFollowUpType(action.type);
  const customerPhone = opportunity?.customerPhone ?? "";
  const stageLabel =
    opportunity?.journey.find((step) => step.stage === opportunity.stage)
      ?.label ?? opportunity?.stage;
  const notes = action.note ? [action.note] : [];

  const historyColumns: Column<ActionHistoryRow>[] = [
    {
      field: "result",
      title: "نتیجه پیگیری",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "performedAction",
      title: "اقدام انجام شده",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "date",
      title: "تاریخ ثبت",
      width: 120,
      render: ({ rowData }) => (
        <span className="text-font-brand">{toJalali(rowData.date)}</span>
      ),
    },
    {
      field: "description",
      title: "توضیحات",
      render: ({ rowData }) => (
        <div className="gap-8x flex min-w-0 items-center">
          <Button
            color="ghost"
            size="sm"
            iconLeft={<IconEye />}
            aria-label="مشاهده توضیحات"
            isDisabled={!rowData.description}
            onPress={() => openHistory(rowData)}
          >
            <span className="xl:hidden">مشاهده</span>
          </Button>
          <span className="text-font-brand hidden min-w-0 truncate xl:inline" title={rowData.description || undefined}>
            {rowData.description || "-"}
          </span>
        </div>
      ),
    },
  ];

  const historyMobile: MobileCardConfig<ActionHistoryRow> = {
    title: {
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.performedAction}</span>
      ),
    },
    subtitle: { label: "نتیجه پیگیری", field: "result" },
    summary: [
      { label: "تاریخ ثبت", field: "date", hasDateFormatter: true },
      {
        type: "custom",
        render: ({ rowData }) => (
          <Button
            color="ghost"
            className="w-full"
            iconLeft={<IconEye />}
            isDisabled={!rowData.description}
            onPress={() => openHistory(rowData)}
          >
            مشاهده توضیحات
          </Button>
        ),
      },
    ],
  };

  const header = (
    <div className="gap-16x flex flex-col justify-between sm:flex-row sm:items-start">
      <div className="gap-8x flex min-w-0 flex-col">
        <h5 className="heading-b5 text-font-default">{action.title}</h5>
        <p className="body-base text-font-neutral">
          جزئیات اقدام، سابقه تعامل و وضعیت پیگیری مرتبط با مشتری
        </p>
        <div className="gap-8x flex flex-wrap items-center">
          <Badge color={extras.status.color} variant="filled" size="sm">
            {extras.status.label}
          </Badge>
          {actionType ? (
            <Badge color="neutral" variant="filled" size="sm">
              {actionType.label}
            </Badge>
          ) : null}
        </div>
      </div>
      <div className="hidden shrink-0 sm:block">{backButton}</div>
    </div>
  );

  const infoCard = (
    <InfoCard
      title="اطلاعات پیگیری"
      icon={<IconBillList />}
      footer={
        <div className="gap-8x flex flex-col sm:flex-row sm:justify-end">
          <Button
            color="ghost"
            isDisabled={!customerPhone}
            onPress={() => {
              window.location.href = `sms:${customerPhone}`;
            }}
          >
            ارسال پیامک
          </Button>
          <Button
            color="ghost"
            isDisabled={!customerPhone}
            onPress={() => {
              window.location.href = `tel:${customerPhone}`;
            }}
          >
            تماس با مشتری
          </Button>
        </div>
      }
    >
      <div className="gap-16x grid grid-cols-1 sm:grid-cols-2">
        <InfoField label="موضوع پیگیری" value={action.title} />
        <InfoField label="نوع پیگیری" value={actionType?.label ?? "—"} />
        <InfoField
          label="تاریخ ایجاد"
          value={formatDateTime(action.createdAt)}
        />
        <InfoField label="موعد پیگیری" value={formatDateTime(action.dueAt)} />
      </div>
    </InfoCard>
  );

  const lastFollowUpsCard = (
    <InfoCard
      title="آخرین پیگیری انجام شده"
      footer={
        <Button className="w-full" isDisabled>
          انجام پیگیری جدید
        </Button>
      }
    >
      <div className="gap-16x flex flex-col">
        {extras.lastFollowUps.map((item) => (
          <div key={item.id} className="gap-4x flex flex-col">
            <span className="body-base text-font-default">{item.title}</span>
            <span className="body-base text-font-neutral">
              تاریخ انجام: {toJalali(item.date)}
            </span>
          </div>
        ))}
      </div>
    </InfoCard>
  );

  const customerCard = (
    <InfoCard
      title="اطلاعات مشتری"
      footer={
        <Button
          color="ghost"
          className="w-full"
          iconLeft={<IconUser />}
          isDisabled={!opportunity?.customerId}
          onPress={() =>
            router.push(
              typeof AllTab.customers.link === "string"
                ? `${AllTab.customers.link}/${opportunity?.customerId}`
                : "/dashboard/customers",
            )
          }
        >
          مشاهده پروفایل مشتری
        </Button>
      }
    >
      <div className="gap-4x flex flex-col">
        <span className="body-base text-font-default">
          {opportunity?.customerName || "—"}
        </span>
        <span className="body-base text-font-neutral">
          <PhoneLink phone={customerPhone} />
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
          className="w-full"
          iconLeft={<IconTarget />}
          onPress={() => router.push(opportunityHref)}
        >
          مشاهده فرصت فروش
        </Button>
      }
    >
      <div className="gap-12x flex flex-col">
        <InfoRow label="فرصت" value={opportunity?.title ?? "—"} />
        <InfoRow label="مرحله" value={stageLabel ?? "—"} />
        <InfoRow
          label="ارزش فرصت"
          value={
            opportunity?.approximateValueToman != null
              ? `${formatNumber(opportunity.approximateValueToman)} تومان`
              : "—"
          }
        />
      </div>
    </InfoCard>
  );

  const paymentCard = (
    <InfoCard title="شرایط پرداخت">
      <div className="gap-12x flex flex-col">
        <InfoRow
          label="پیش‌پرداخت"
          value={`${String(extras.payment.advancePercent)}٪`}
        />
        <InfoRow
          label="باقی‌مانده"
          value={`${String(extras.payment.remainPercent)}٪`}
        />
        <InfoRow
          label="اعتبار"
          value={`${String(extras.payment.validityDays)} روز`}
        />
      </div>
    </InfoCard>
  );

  const historySection = (
    <div className="gap-16x flex flex-col">
      <h6 className="heading-b6 text-font-default">
        لیست پیگیری‌های انجام شده
      </h6>
      <TableResponsiveOffline
        columns={historyColumns}
        data={extras.history}
        rowKey="id"
        mobile={historyMobile}
        variant="primary"
        emptyState={{
          title: "هنوز پیگیری‌ای انجام نشده",
          subtitle: "پیگیری‌های انجام‌شده برای این اقدام اینجا دیده می‌شوند.",
        }}
        className="min-w-0"
      />
    </div>
  );

  const notesCard = (
    <InfoCard title="یادداشت‌های اقدام" icon={<IconChatLine />}>
      {notes.length ? (
        <div className="gap-8x flex flex-col">
          {notes.map((note, index) => (
            <FaqItem
              key={index}
              title={`یادداشت ${String(index + 1)}`}
              defaultOpen={index === 0}
            >
              <p className="body-base text-font-default whitespace-pre-wrap">
                {note}
              </p>
            </FaqItem>
          ))}
        </div>
      ) : (
        <p className="body-base text-font-neutral">
          یادداشتی برای این اقدام ثبت نشده است.
        </p>
      )}
    </InfoCard>
  );

  return (
    <div className="gap-16x px-16x pt-16x mb-16x flex flex-col md:pt-0">
      <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-10 shadow-sm sm:hidden">
        {backButton}
      </div>

      {header}

      <div className="gap-16x flex flex-col xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] xl:items-start">
        <aside className="gap-16x grid grid-cols-1 md:grid-cols-2 xl:col-start-2 xl:grid-cols-1">
          {lastFollowUpsCard}
          {customerCard}
          {saleOpCard}
          {paymentCard}
        </aside>
        <section className="gap-16x flex min-w-0 flex-col xl:col-start-1 xl:row-start-1">
          {infoCard}
          {historySection}
          {notesCard}
        </section>
      </div>

      <ResponsiveModal
        isOpen={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
        desktopModalClassName="w-[516px] max-w-[92vw]"
        modalName="action-history-description"
      >
        <div className="gap-24x flex flex-col">
          <ModalHeader
            title="توضیحات پیگیری"
            description={historyItem?.performedAction}
            onOpenChange={setIsHistoryOpen}
          />
          <p className="body-base text-font-default whitespace-pre-wrap">
            {historyItem?.description}
          </p>
          <div className="border-border-subtle pt-12x border-t border-dashed">
            <Button
              color="ghost"
              className="w-full"
              onPress={() => setIsHistoryOpen(false)}
            >
              بستن
            </Button>
          </div>
        </div>
      </ResponsiveModal>
    </div>
  );
};

export default ActionDetail;
