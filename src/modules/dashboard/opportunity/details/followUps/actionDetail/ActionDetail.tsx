"use client";

import dynamic from "next/dynamic";
import EmptyCard from "@/components/EmptyCard";
import PhoneLink from "@/components/PhoneLink";
import ModalHeader from "@/components/modals/ModalHeader";
import { toFollowUpStage } from "@/components/modals/FollowUpModal/followUpModal.constants";
import type { FollowUpPayload } from "@/components/modals/FollowUpModal/followUpModal.types";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import {
  useSalesOpAction,
  useSalesOpportunityDetail,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import type { SalesOpActionEntry } from "@/modules/dashboard/opportunity/opportunity.types";
import {
  IconArrowLeft,
  IconBillList,
  IconEye,
  IconNotebook,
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
  SortToggle,
  TableResponsiveOffline,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useSmartBack } from "st/hooks/useSmartBack";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";

const FollowUpModal = dynamic(
  () => import("@/components/modals/FollowUpModal/FollowUpModal"),
  {
    ssr: false,
  },
);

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
  footerClassName,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  footerClassName?: string;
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
      <div
        className={cn(
          "border-border-subtle p-16x border-t border-dashed",
          footerClassName,
        )}
      >
        {footer}
      </div>
    ) : null}
  </div>
);

/** A completed follow-up (action `entries`) shaped for the history table. */
type ActionHistoryRow = {
  id: string;
  result: string;
  createdAt: string;
  note: string;
};

const toHistoryRow = (entry: SalesOpActionEntry): ActionHistoryRow => ({
  id: entry.id,
  result: entry.resultLabel?.trim() ?? "",
  createdAt: entry.createdAt,
  note: entry.note?.trim() ?? "",
});

const hasHistoryDetails = (row: ActionHistoryRow) => Boolean(row.note);

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

const parsePaymentTerm = (term?: string | null) => {
  const value = term?.trim();
  if (!value) return null;
  const [advance, remain] = value.split("_");
  const advancePercent = Number(advance);
  const remainPercent = Number(remain);
  if (!Number.isFinite(advancePercent) || !Number.isFinite(remainPercent)) {
    return { label: value };
  }
  return { advancePercent, remainPercent };
};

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

  const [historyItem, setHistoryItem] = useState<ActionHistoryRow | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historySort, setHistorySort] = useState<SortOption>("newest");
  const followUpRef = useModalRef();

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
  const history = (action.entries ?? [])
    .map(toHistoryRow)
    .toSorted((a, b) =>
      historySort === "newest"
        ? b.createdAt.localeCompare(a.createdAt)
        : a.createdAt.localeCompare(b.createdAt),
    );

  const openFollowUp = () =>
    followUpRef.current.open({
      actionTitle: action.title,
      actionId,
      opportunityId: id,
      opportunityTitle: opportunity?.title ?? "",
      actionType: action.type,
      actionTypeLabel:
        action.typeLabel ?? getFollowUpType(action.type)?.label,
      customerId: opportunity?.customerId || undefined,
      customerName: opportunity?.customerName || undefined,
      customerPhone: opportunity?.customerPhone || undefined,
      stage: toFollowUpStage(opportunity?.stage),
      owner: opportunity?.ownerUserId
        ? { id: opportunity.ownerUserId, label: opportunity.ownerName }
        : undefined,
      dueAt: action.dueAt,
    } satisfies FollowUpPayload);

  const historyColumns: Column<ActionHistoryRow>[] = [
    {
      field: "result",
      title: "نتیجه پیگیری",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      width: 150,
      hasDateFormatter: true,
    },
    {
      field: "note",
      title: "توضیحات",
      render: ({ rowData }) => (
        <div className="gap-8x flex min-w-0 items-center">
          <Button
            color="ghost"
            size="sm"
            iconLeft={<IconEye width={16} height={16} className="shrink-0" />}
            aria-label="مشاهده توضیحات"
            isDisabled={!hasHistoryDetails(rowData)}
            onPress={() => openHistory(rowData)}
          >
            <span className="xl:hidden">مشاهده</span>
          </Button>
          <span
            className="text-font-brand hidden min-w-0 truncate xl:inline"
            title={rowData.note || undefined}
          >
            {rowData.note || "-"}
          </span>
        </div>
      ),
    },
  ];

  const historyMobile: MobileCardConfig<ActionHistoryRow> = {
    title: {
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.result}</span>
      ),
    },
    // subtitle: { label: "نتیجه پیگیری", field: "result" },
    summary: [
      { label: "تاریخ ثبت", field: "createdAt", hasDateFormatter: true },
      {
        type: "custom",
        render: ({ rowData }) => (
          <Button
            color="ghost"
            className="w-full"
            iconLeft={<IconEye />}
            isDisabled={!hasHistoryDetails(rowData)}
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
      footerClassName=" lg:hidden lg:border-none! lg:p-0!"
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

  const paymentTerm = parsePaymentTerm(action.relatedPaymentTerm);
  const paymentCard = paymentTerm ? (
    <InfoCard title="شرایط پرداخت">
      <div className="gap-12x flex flex-col">
        {"label" in paymentTerm ? (
          <InfoRow label="شرایط پیش‌پرداخت" value={paymentTerm.label} />
        ) : (
          <>
            <InfoRow
              label="پیش‌پرداخت"
              value={`${formatNumber(paymentTerm.advancePercent)}٪`}
            />
            <InfoRow
              label="باقی‌مانده"
              value={`${formatNumber(paymentTerm.remainPercent)}٪`}
            />
          </>
        )}
      </div>
    </InfoCard>
  ) : null;

  const historySection = (
    <div className="gap-16x flex flex-col">
      <div className="gap-8x flex flex-wrap items-center justify-between">
        <h6 className="heading-b6 text-font-default">لیست پیگیری‌های انجام شده</h6>
        <div className="gap-8x flex items-center">
          {history.length ? (
            <Button onPress={openFollowUp}>انجام پیگیری</Button>
          ) : null}
          <SortToggle
            sort={historySort}
            onChange={setHistorySort}
            SortItems={["newest", "oldest"]}
            SortLabels={SORT_LABELS}
          />
        </div>
      </div>
      {history.length ? (
        <TableResponsiveOffline
          onRowClick={openHistory}
          canClickRow={hasHistoryDetails}
          columns={historyColumns}
          data={history}
          rowKey="id"
          mobile={historyMobile}
          variant="primary"
          className="min-w-0"
        />
      ) : (
        <EmptyCard
          title="هنوز پیگیری‌ای انجام نشده است"
          description="پیگیری‌های انجام‌شده برای مشتریان در این بخش نمایش داده می‌شوند تا بتوانید سوابق ارتباطات، نتایج پیگیری‌ها و روند پیشرفت هر فرصت فروش را بررسی کنید."
          action={<Button onPress={openFollowUp}>انجام پیگیری</Button>}
        />
      )}
    </div>
  );

  const notesCard = (
    <InfoCard title="یادداشت‌های اقدام" icon={<IconNotebook />}>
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
        <EmptyCard
          title="هنوز یادداشتی ثبت نشده است"
          description="یادداشت‌های خود را ثبت کنید تا جزئیات مهم، نکات گفتگو و اطلاعات موردنیاز را همیشه در دسترس داشته باشید."
        />
      )}
    </InfoCard>
  );

  return (
    <div className="gap-16x px-16x pt-16x mb-16x flex flex-col md:pt-0">
      <div className="bg-surface-defaultWhite p-16x -mx-16x -mt-16x sticky top-0 z-50 shadow-sm sm:hidden">
        {backButton}
      </div>

      {header}

      <div className="gap-16x flex flex-col xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] xl:items-start">
        <aside className="gap-16x grid grid-cols-1 md:grid-cols-2 xl:col-start-2 xl:grid-cols-1">
          {customerCard}
          {saleOpCard}
          {paymentTerm ? paymentCard : null}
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
            description={historyItem?.result || undefined}
            onOpenChange={setIsHistoryOpen}
          />
          <p className="body-base text-font-default whitespace-pre-wrap">
            {historyItem?.note || "—"}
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

      <FollowUpModal ref={followUpRef} />
    </div>
  );
};

export default ActionDetail;
