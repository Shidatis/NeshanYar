"use client";

import dynamic from "next/dynamic";
import EmptyCard from "@/components/EmptyCard";
import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import TableMenuAction from "@/components/TableMenuAction";
import { IconForbiddenCircle } from "icons";
import { useRef, useState, type ReactNode } from "react";
import Button from "st/components/Button";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useModalRef } from "st/hooks/ModalRef";
import { useApiMutation } from "st/hooks/useApi";
import SmsCampaignStatusBadge from "./SmsCampaignStatusBadge";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import SmsSectionHeader from "./SmsSectionHeader";
import {
  formatCost,
  SMS_CAMPAIGN_STATUS_LABELS,
  type SmsCampaign,
  type SmsCampaignsResponse,
} from "./smsCampaign.types";

const SmsCampaignDetailsModal = dynamic(() => import("./SmsCampaignDetailsModal"), {
  ssr: false,
});

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه وضعیت‌ها",
  Object.entries(SMS_CAMPAIGN_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
  })),
);

const PAGE_SIZE = 10;
/** `sortDir: "desc"` is the default, so only search/status count as filters. */
const DEFAULT_FILTERS = { sortDir: "desc" };

const CANCEL_LABEL = "لغو ارسال";

const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

/** Only a scheduled campaign can be canceled (DELETE). */
const canCancel = (campaign: SmsCampaign) => campaign.status === "scheduled";

/** Shows the empty card instead of the list when no campaign exists yet (no search/status filter). */
const CampaignsListContent = ({ children }: { children: ReactNode }) => {
  const { data, isLoading, isError, filters } = useListContainer();
  const hasSearchOrStatus =
    Boolean(String(filters.search ?? "").trim()) || Boolean(filters.status);
  const isEmpty =
    !isLoading &&
    !isError &&
    !hasSearchOrStatus &&
    !(data as SmsCampaignsResponse | undefined)?.data?.items?.length;

  if (isEmpty) {
    return (
      <EmptyCard
        title="هنوز کمپینی اجرا نشده است"
        description="با ایجاد اولین کمپین، می‌توانید پیام‌های هدفمند خود را برای مشتریان ارسال کنید و وضعیت اجرا و نتایج هر کمپین را در این بخش پیگیری کنید."
        className="border-0 p-0"
      />
    );
  }

  return (
    <>
      <ListFiltersToolbar
        searchPlaceholder="جستجو بر اساس عنوان کمپین ..."
        filters={[STATUS_FILTER]}
      />
      {children}
    </>
  );
};

/** لیست «کمپین‌های شما»؛ جستجو، فیلتر وضعیت، مرتب‌سازی و صفحه‌بندی سمت سرور */
const SmsCampaigns = () => {
  const { canOperate } = usePlanAccess();
  const canWriteSms = canOperate("sms");
  const notifyPlanLock = useNotifyPlanLock();
  const detailsRef = useModalRef();
  const cancelRef = useRef<ConfirmationModalRef>(null);
  const [campaignToCancel, setCampaignToCancel] = useState<SmsCampaign | null>(
    null,
  );

  const { mutate: cancelCampaign, isPending: isCanceling } = useApiMutation({
    url: SendApi.smsCampaign(""),
    method: "DELETE",
    invalidateQueries: [GetApi.smsCampaigns.key, GetApi.smsSummary.key],
    onSuccess: () => {
      setCampaignToCancel(null);
      cancelRef.current?.close();
    },
    successMessage: "ارسال کمپین لغو شد",
    successVariant: "info",
  });

  const openDetails = (campaign: SmsCampaign) =>
    detailsRef.current?.open(campaign);

  const openCancel = (campaign: SmsCampaign) => {
    if (!canWriteSms) {
      notifyPlanLock?.("sms");
      return;
    }
    setCampaignToCancel(campaign);
    cancelRef.current?.open();
  };

  const handleConfirmCancel = () => {
    if (!canWriteSms) {
      notifyPlanLock?.("sms");
      return;
    }
    if (!campaignToCancel) return;
    cancelCampaign(undefined, SendApi.smsCampaign(campaignToCancel.id));
  };

  const columns: Column<SmsCampaign>[] = [
    {
      field: "title",
      title: "نام کمپین",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.title}>
          {rowData.title}
        </span>
      ),
    },
    {
      field: "audienceLabel",
      title: "مخاطبان",
      hasFullSize: true,
      render: ({ rowData }) => <BrandText>{rowData.audienceLabel}</BrandText>,
    },
    {
      field: "createdAt",
      title: "زمان ایجاد",
      hasDateFormatter: true,
      maxWidth: 120,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => (
        <SmsCampaignStatusBadge
          status={rowData.status}
          statusLabel={rowData.statusLabel}
        />
      ),
    },
    {
      field: "costToman",
      title: "هزینه",
      render: ({ rowData }) => (
        <BrandText>{formatCost(rowData.costToman)}</BrandText>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="campaign-action"
          items={[
            {
              id: "details",
              label: "مشاهده جزئیات کمپین",
              onAction: () => openDetails(rowData),
            },
            {
              id: "cancel",
              label: CANCEL_LABEL,
              tone: "danger",
              icon: IconForbiddenCircle,
              planLocked: !canWriteSms, planFeature: "sms", isDisabled: canWriteSms && (!canCancel(rowData)),
              onAction: () => openCancel(rowData),
            },
          ]}
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<SmsCampaign> = {
    badge: (row) => (
      <SmsCampaignStatusBadge
        status={row.status}
        statusLabel={row.statusLabel}
        variant="outlined"
        size="md"
        className="w-full justify-center"
      />
    ),
    title: { field: "title" },
    subtitle: {
      label: "زمان ایجاد",
      field: "createdAt",
      hasDateFormatter: true,
    },
    summary: [
      {
        label: "مخاطبان",
        field: "audienceLabel",
        render: ({ rowData }) => <BrandText>{rowData.audienceLabel}</BrandText>,
      },
      {
        label: "هزینه",
        field: "costToman",
        render: ({ rowData }) => (
          <BrandText>{formatCost(rowData.costToman)}</BrandText>
        ),
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x flex flex-col">
        <Button
          color="ghost"
          variant="outlined"
          className="w-full"
          onPress={() => openDetails(rowData)}
        >
          مشاهده جزئیات کمپین
        </Button>
        <Button
          color="error"
          variant="outlined"
          className="w-full"
          planLocked={!canWriteSms} planFeature="sms" isDisabled={canWriteSms && (!canCancel(rowData))}
          onPress={() => openCancel(rowData)}
        >
          {CANCEL_LABEL}
        </Button>
      </div>
    ),
  };

  return (
    <section className="border-border-subtle rounded-12r p-16x md:p-24x gap-24x flex min-w-0 flex-col md:border">
      <SmsSectionHeader
        title="کمپین‌های شما"
        description="وضعیت ارسال‌ها و نتیجه هر کمپین را پیگیری کنید."
      />

      <ListContainer
        url={GetApi.smsCampaigns.url}
        queryKey={GetApi.smsCampaigns.key}
        defaultPageSize={PAGE_SIZE}
        defaultFilters={DEFAULT_FILTERS}
      >
        <CampaignsListContent>
          <TableResponsive
            onRowClick={openDetails}
            columns={columns}
            rowKey="id"
            mobile={mobileCard}
            filteredEmptyTitle="کمپینی با این مشخصات پیدا نشد"
            filteredEmptyDescription="عبارت جستجو یا فیلتر وضعیت را تغییر دهید."
            className="min-w-0 "
          />
        </CampaignsListContent>
      </ListContainer>

      <SmsCampaignDetailsModal ref={detailsRef} />
      <ConfirmationModal
        ref={cancelRef}
        title={`شما در حال لغو ارسال کمپین ( ${campaignToCancel?.title ?? ""} ) هستید.`}
        description="در صورت تایید، ارسال زمان‌بندی شده این کمپین لغو می‌شود و پیامکی برای مخاطبان ارسال نخواهد شد."
        confirmButtonText="تایید لغو"
        isSubmiting={isCanceling}
        handleSubmit={handleConfirmCancel}
      />
    </section>
  );
};

export default SmsCampaigns;
