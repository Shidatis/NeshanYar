"use client";

import dynamic from "next/dynamic";
import EmptyCard from "@/components/EmptyCard";
import PhoneLink from "@/components/PhoneLink";
import ModalHeader from "@/components/modals/ModalHeader";
import { toFollowUpStage } from "@/components/modals/FollowUpModal/followUpModal.constants";
import type { FollowUpPayload } from "@/components/modals/FollowUpModal/followUpModal.types";
import {
  getFollowUpType,
  type FollowUpTypeId,
} from "@/components/modals/AddFollowUpModal/followUp.constants";
import {
  useSalesOpAction,
  useSalesOpportunityDetail,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import type {
  ActionAttachment,
  SalesOpActionEntry,
} from "@/modules/dashboard/opportunity/opportunity.types";
import {
  IconAdd,
  IconArrowLeft,
  IconBillList,
  IconClose,
  IconEye,
  IconNotebook,
  IconRefresh,
  IconTarget,
  IconUser,
} from "icons";
import { useParams, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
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
import { useToast } from "st/hooks/useToast";
import { useSmartBack } from "st/hooks/useSmartBack";
import { formatNumber } from "st/utils/parser";
import { cn, toJalali } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const FollowUpModal = dynamic(
  () => import("@/components/modals/FollowUpModal/FollowUpModal"),
  {
    ssr: false,
  },
);

const EMPTY_LABEL = "—";
const STATUS_HINT =
  "امکان تغییر وضعیت نتیجه پیگیری فقط برای آخرین پیگیری انجام شده قابل اعمال است و در بقیه موارد امکان تغییر وضعیت وجود ندارد.";

const formatDateTime = (iso?: string | null) => {
  if (!iso) return EMPTY_LABEL;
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
  responsibleName: string;
  createdAt: string;
  note: string;
  attachments: ActionAttachment[];
};

const toHistoryRow = (entry: SalesOpActionEntry): ActionHistoryRow => ({
  id: entry.id,
  result: entry.resultLabel?.trim() ?? "",
  responsibleName: entry.createdByName?.trim() || EMPTY_LABEL,
  createdAt: entry.createdAt,
  note: entry.note?.trim() || entry.outcomeLabel?.trim() || "",
  attachments: entry.attachments ?? [],
});

const hasHistoryDetails = (row: ActionHistoryRow) =>
  Boolean(row.note || row.attachments.length);

const AttachmentLinks = ({
  attachments,
  emptyLabel = EMPTY_LABEL,
}: {
  attachments: ActionAttachment[];
  emptyLabel?: string;
}) => {
  if (!attachments.length) {
    return <span className="text-font-accent body-base">{emptyLabel}</span>;
  }

  return (
    <div className="gap-4x flex min-w-0 flex-col">
      {attachments.map((file) => (
        <a
          key={file.id ?? file.key}
          className="text-font-accent body-base min-w-0 truncate"
          href={file.url}
          target="_blank"
          rel="noreferrer"
          download={file.originalName}
          title={file.originalName}
          dir="auto"
          onClick={(e) => e.stopPropagation()}
        >
          {file.originalName}
        </a>
      ))}
    </div>
  );
};

const latestEntryId = (entries: SalesOpActionEntry[]) =>
  entries.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))[0]?.id;

const TypeBadge = ({
  type,
  fullWidth,
}: {
  type?: FollowUpTypeId | null;
  fullWidth?: boolean;
}) => {
  if (!type) return null;
  const option = getFollowUpType(type);
  if (!option) return null;
  return (
    <Badge
      color={option.color}
      variant={fullWidth ? "outlined" : "filled"}
      size={fullWidth ? "md" : "sm"}
      className={fullWidth ? "w-full" : undefined}
    >
      {option.label}
    </Badge>
  );
};

const StatusHintBanner = ({ onDismiss }: { onDismiss: () => void }) => (
  <div className="border-border-info bg-surface-infoSubtle rounded-12r p-12x gap-8x flex items-start border">
    <p className="body-base text-font-info min-w-0 flex-1">{STATUS_HINT}</p>
    {/* <Button
      color="ghost"
      size="sm"
      className="shrink-0"
      aria-label="بستن راهنما"
      iconLeft={<IconClose width={16} height={16} />}
      onPress={onDismiss}
    /> */}
  </div>
);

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
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const { showToast } = useToast();

  const [historyItem, setHistoryItem] = useState<ActionHistoryRow | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historySort, setHistorySort] = useState<SortOption>("newest");
  const [showStatusHint, setShowStatusHint] = useState(true);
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
  const actionNote = action.note?.trim() ?? "";
  const actionAttachments = action.attachments ?? [];
  const entries = action.entries ?? [];
  const latestId = latestEntryId(entries);
  const history = entries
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

  const canChangeStatus = (row: ActionHistoryRow) => row.id === latestId;

  const notifyChangeStatusComingSoon = () =>
    showToast({
      type: "info",
      content: "این امکان به‌زودی فعال می‌شود.",
      hasClose: true,
      duration: 2000,
    });

  const historyColumns: Column<ActionHistoryRow>[] = [
    {
      field: "result",
      title: "نتیجه پیگیری",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "responsibleName",
      title: "مسئول",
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
            {rowData.note || EMPTY_LABEL}
          </span>
        </div>
      ),
    },
    {
      field: "attachments",
      title: "پیوست",
      width: 160,
      render: ({ rowData }) => (
        <AttachmentLinks attachments={rowData.attachments} />
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 90,
      render: ({ rowData }) => (
        <Button
          color="ghost"
          size="sm"
          aria-label="تغییر وضعیت"
          planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!canChangeStatus(rowData))}
          iconLeft={<IconRefresh width={18} height={18} />}
          onPress={notifyChangeStatusComingSoon}
        />
      ),
    },
  ];

  const historyMobile: MobileCardConfig<ActionHistoryRow> = {
    badge: () => <TypeBadge type={action.type} fullWidth />,
    title: {
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.result}</span>
      ),
    },
    summary: [
      { label: "تاریخ ثبت", field: "createdAt", hasDateFormatter: true },
    ],
    expanded: [
      {
        label: "مسئول",
        field: "responsibleName",
      },
      {
        type: "custom",
        render: ({ rowData }) => (
          <div className="gap-8x flex items-start justify-between">
            <span className="body-base text-font-neutral shrink-0">پیوست</span>
            <AttachmentLinks attachments={rowData.attachments} />
          </div>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x grid grid-cols-2">
        <Button
          color="ghost"
          iconLeft={<IconEye />}
          isDisabled={!hasHistoryDetails(rowData)}
          onPress={() => openHistory(rowData)}
        >
          مشاهده
        </Button>
        <Button
          color="ghost"
          iconLeft={<IconRefresh />}
          planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (!canChangeStatus(rowData))}
          onPress={notifyChangeStatusComingSoon}
        >
          تغییر وضعیت
        </Button>
      </div>
    ),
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

  const registerFollowUpButton = (
    <Button
      iconLeft={<IconAdd className="shrink-0" />}
      onPress={openFollowUp}
      planLocked={!canWriteCrm} planFeature="crm"
    >
      ثبت پیگیری
    </Button>
  );

  const historySection = (
    <div className="gap-16x flex flex-col">
      <div className="gap-8x flex flex-wrap items-center justify-between">
        <h6 className="heading-b6 text-font-default">نتایج پیگیری</h6>
        <div className="gap-8x flex flex-wrap items-center">
          {history.length ? registerFollowUpButton : null}
          <SortToggle
            sort={historySort}
            onChange={setHistorySort}
            SortItems={["newest", "oldest"]}
            SortLabels={SORT_LABELS}
          />
        </div>
      </div>
      {history.length && showStatusHint ? (
        <StatusHintBanner onDismiss={() => setShowStatusHint(false)} />
      ) : null}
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
          action={registerFollowUpButton}
        />
      )}
    </div>
  );

  const notesCard = (
    <InfoCard title="یادداشت و پیوست اقدام" icon={<IconNotebook />}>
      {actionNote || actionAttachments.length ? (
        <div className="gap-12x flex flex-col">
          {actionNote ? (
            <p className="body-base text-font-default whitespace-pre-wrap">
              {actionNote}
            </p>
          ) : null}
          <div className="gap-8x flex min-w-0 flex-col sm:flex-row sm:items-start">
            <span className="body-base text-font-neutral shrink-0">
              پیوست‌ها:
            </span>
            <AttachmentLinks
              attachments={actionAttachments}
              emptyLabel="بدون پیوست"
            />
          </div>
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

      <div className="gap-16x flex flex-col xl:grid xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] xl:items-start mb-16x">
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
          {historyItem?.attachments.length ? (
            <div className="gap-8x flex min-w-0 flex-col">
              <span className="body-base text-font-neutral">پیوست‌ها</span>
              <AttachmentLinks attachments={historyItem.attachments} />
            </div>
          ) : null}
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
