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
import SmsCampaignStatusBadge from "@/modules/dashboard/sms-panel/SmsCampaignStatusBadge";
import SmsSectionHeader from "@/modules/dashboard/sms-panel/SmsSectionHeader";
import {
  formatCost,
  SMS_CAMPAIGN_STATUS_LABELS,
} from "@/modules/dashboard/sms-panel/smsCampaign.types";
import {
  ADMIN_SMS_CAMPAIGN_STATUSES,
  type AdminSmsCampaign,
  type AdminSmsCampaignsResponse,
} from "./adminSmsCampaign.types";

const AdminSmsCampaignDetailsModal = dynamic(
  () => import("./AdminSmsCampaignDetailsModal"),
  { ssr: false },
);

const STATUS_FILTER = createListFilter(
  "status",
  "وضعیت: همه وضعیت‌ها",
  ADMIN_SMS_CAMPAIGN_STATUSES.map((id) => ({
    id,
    label: SMS_CAMPAIGN_STATUS_LABELS[id],
  })),
);

const PAGE_SIZE = 10;
const DEFAULT_FILTERS = { sortDir: "desc" };
const CANCEL_LABEL = "لغو ارسال";

const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

const canCancel = (campaign: AdminSmsCampaign) =>
  campaign.status === "scheduled";

const CampaignsListContent = ({ children }: { children: ReactNode }) => {
  const { data, isLoading, isError, filters } = useListContainer();
  const hasSearchOrStatus =
    Boolean(String(filters.search ?? "").trim()) || Boolean(filters.status);
  const isEmpty =
    !isLoading &&
    !isError &&
    !hasSearchOrStatus &&
    !(data as AdminSmsCampaignsResponse | undefined)?.data?.items?.length;

  if (isEmpty) {
    return (
      <EmptyCard
        title="هنوز کمپینی اجرا نشده است"
        description="با ایجاد اولین کمپین، می‌توانید پیام‌های هدفمند خود را برای کاربران ارسال کنید و وضعیت اجرا و نتایج هر کمپین را در این بخش پیگیری کنید."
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

const AdminSmsCampaigns = () => {
  const detailsRef = useModalRef();
  const cancelRef = useRef<ConfirmationModalRef>(null);
  const [campaignToCancel, setCampaignToCancel] = useState<AdminSmsCampaign | null>(
    null,
  );

  const { mutate: cancelCampaign, isPending: isCanceling } = useApiMutation({
    url: SendApi.adminSmsPanelCampaign(""),
    method: "DELETE",
    invalidateQueries: [
      GetApi.adminSmsPanelCampaigns.key,
      GetApi.adminSmsPanelSummary.key,
    ],
    onSuccess: () => {
      setCampaignToCancel(null);
      cancelRef.current?.close();
    },
    successMessage: "ارسال کمپین لغو شد",
    successVariant: "info",
  });

  const openDetails = (campaign: AdminSmsCampaign) =>
    detailsRef.current?.open(campaign);

  const openCancel = (campaign: AdminSmsCampaign) => {
    setCampaignToCancel(campaign);
    cancelRef.current?.open();
  };

  const handleConfirmCancel = () => {
    if (!campaignToCancel) return;
    cancelCampaign(undefined, SendApi.adminSmsPanelCampaign(campaignToCancel.id));
  };

  const columns: Column<AdminSmsCampaign>[] = [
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
              isDisabled: !canCancel(rowData),
              onAction: () => openCancel(rowData),
            },
          ]}
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<AdminSmsCampaign> = {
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
          isDisabled={!canCancel(rowData)}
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
        url={GetApi.adminSmsPanelCampaigns.url}
        queryKey={GetApi.adminSmsPanelCampaigns.key}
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

      <AdminSmsCampaignDetailsModal ref={detailsRef} />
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

export default AdminSmsCampaigns;
