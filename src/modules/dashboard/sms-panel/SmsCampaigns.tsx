"use client";

import EmptyCard from "@/components/EmptyCard";
import TableMenuAction from "@/components/TableMenuAction";
import { IconTrashBin } from "icons";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import {
  SearchBar,
  SortToggle,
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { useModalRef } from "st/hooks/ModalRef";
import { formatNumber } from "st/utils/parser";
import SmsCampaignDetailsModal from "./SmsCampaignDetailsModal";
import SmsCampaignStatusBadge from "./SmsCampaignStatusBadge";
import SmsSectionHeader from "./SmsSectionHeader";
import { MOCK_SMS_CAMPAIGNS } from "./smsPanel.mock";
import {
  formatAudience,
  SMS_CAMPAIGN_STATUS_META,
  type SmsCampaign,
  type SmsCampaignsResponse,
} from "./smsCampaign.types";

const ALL_STATUSES = "all";

const STATUS_FILTER_ITEMS: ComboOption[] = [
  { id: ALL_STATUSES, label: "وضعیت: همه وضعیت‌ها" },
  ...Object.entries(SMS_CAMPAIGN_STATUS_META).map(([id, { label }]) => ({
    id,
    label,
  })),
];

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

const PAGE_SIZE = 10;
/** `sortDir: "desc"` is the default, so only search/status count as filters. */
const DEFAULT_FILTERS = { sortDir: "desc" };

/** No campaigns API yet: the list shows mock rows and fires no request. */
const MOCK_CAMPAIGNS_RESPONSE: SmsCampaignsResponse = {
  data: { items: MOCK_SMS_CAMPAIGNS, total: MOCK_SMS_CAMPAIGNS.length },
};

const formatCost = (cost: number) => `${formatNumber(cost)} تومان`;

const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

const CampaignsToolbar = () => {
  const { filters, setFilters } = useListContainer();
  const status = typeof filters.status === "string" ? filters.status : null;
  const sort: SortOption = filters.sortDir === "asc" ? "oldest" : "newest";

  return (
    <div className="gap-8x md:gap-16x flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
      <SearchBar
        search={typeof filters.search === "string" ? filters.search : undefined}
        onSearchChange={(search) => setFilters({ search }, "add")}
        placeholder="جستجو بر اساس عنوان کمپین ..."
        className="lg:max-w-[300px]"
        clear
      />
      <div className="gap-8x md:gap-16x grid grid-cols-1 md:grid-cols-2 lg:flex lg:items-center">
        <div className="min-w-0 lg:w-[220px]">
          <FilterDropDown
            title="وضعیت: همه وضعیت‌ها"
            items={STATUS_FILTER_ITEMS}
            value={status}
            onChange={(option) =>
              setFilters(
                {
                  status:
                    option?.id == null || option.id === ALL_STATUSES
                      ? undefined
                      : String(option.id),
                },
                "add",
              )
            }
            className="min-w-0 [&>span]:block [&>span]:min-w-0 [&>span]:truncate"
          />
        </div>
        <SortToggle
          sort={sort}
          onChange={(next) =>
            setFilters({ sortDir: next === "oldest" ? "asc" : "desc" }, "add")
          }
          SortItems={["newest", "oldest"]}
          SortLabels={SORT_LABELS}
          className="w-full min-w-0 justify-center max-lg:h-11 lg:w-auto"
        />
      </div>
    </div>
  );
};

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
      <CampaignsToolbar />
      {children}
    </>
  );
};

/** لیست «کمپین‌های شما»؛ جستجو، فیلتر وضعیت، مرتب‌سازی و صفحه‌بندی سمت سرور */
const SmsCampaigns = () => {
  const detailsRef = useModalRef();

  const openDetails = (campaign: SmsCampaign) =>
    detailsRef.current?.open(campaign);

  const columns: Column<SmsCampaign>[] = [
    {
      field: "name",
      title: "نام کمپین",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.name}>
          {rowData.name}
        </span>
      ),
    },
    {
      field: "audience",
      title: "مخاطبان",
      hasFullSize: true,
      render: ({ rowData }) => <BrandText>{formatAudience(rowData)}</BrandText>,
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
        <SmsCampaignStatusBadge status={rowData.status} />
      ),
    },
    {
      field: "cost",
      title: "هزینه",
      render: ({ rowData }) => (
        <BrandText>{formatCost(rowData.cost)}</BrandText>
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
              // No delete endpoint on the backend yet.
              id: "delete",
              label: "حذف کمپین از لیست",
              tone: "danger",
              icon: IconTrashBin,
              isDisabled: true,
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
        variant="outlined"
        size="md"
        className="w-full justify-center"
      />
    ),
    title: { field: "name" },
    subtitle: {
      label: "زمان ایجاد",
      field: "createdAt",
      hasDateFormatter: true,
    },
    summary: [
      {
        label: "مخاطبان",
        field: "audience",
        render: ({ rowData }) => (
          <BrandText>{formatAudience(rowData)}</BrandText>
        ),
      },
      {
        label: "هزینه",
        field: "cost",
        render: ({ rowData }) => (
          <BrandText>{formatCost(rowData.cost)}</BrandText>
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
        <Button color="error" variant="outlined" className="w-full" isDisabled>
          حذف کمپین از لیست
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
        url=""
        queryKey={["sms-campaigns"]}
        initialData={MOCK_CAMPAIGNS_RESPONSE}
        defaultPageSize={PAGE_SIZE}
        defaultFilters={DEFAULT_FILTERS}
        enabled={false}
      >
        <CampaignsListContent>
          <TableResponsive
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
    </section>
  );
};

export default SmsCampaigns;
