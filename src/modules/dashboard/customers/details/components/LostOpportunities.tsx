"use client";

import TableMenuAction from "@/components/TableMenuAction";
import type { SalesOpLostItem } from "@/modules/dashboard/opportunity/opportunity.types";
import { IconArrowLeft, IconTrashBin } from "icons";
import { useMemo } from "react";
import Button from "st/components/Button";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import {
  Column,
  MobileCardConfig,
  SearchBar,
  SortToggle,
  TableResponsive,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi } from "st/constants/api";
import { formatCompactPrice } from "st/utils/unitDisplay";

type FiltersProps = {
  onBack: () => void;
};

type Props = FiltersProps & {
  /** اگر پر باشد، فقط فرصت‌های از دست‌رفته‌ی همین مشتری (query param `customerId`) */
  customerId?: string;
};

const SORT_CYCLE: SortOption[] = ["newest", "oldest"];
const PAGE_SIZE = 10;
/** فیلد مرتب‌سازی سمت سرور (هم‌الگو با مشتریان: sortBy / sortDir) */
const SORT_FIELD = "created_at";

const lastStageText = (row: SalesOpLostItem) =>
  row.lastStageLabel ?? row.lastStage ?? "—";

const columns: Column<SalesOpLostItem>[] = [
  {
    field: "title",
    title: "عنوان فرصت فروش",
  },
  {
    field: "customerName",
    title: "مشتری",
    render: ({ rowData }) => rowData.customerName || "—",
  },
  {
    field: "approximateValueToman",
    title: "ارزش تقریبی",
    render: ({ rowData }) =>
      formatCompactPrice(rowData.approximateValueToman ?? 0),
  },
  {
    field: "customerPhone",
    title: "شماره تماس",
    responsive: { hideBelow: "lg" },
    render: ({ rowData }) => rowData.customerPhone || "—",
  },
  {
    field: "ownerName",
    title: "مسئول",
    responsive: { hideBelow: "lg" },
    render: ({ rowData }) => rowData.ownerName || "—",
  },
  {
    field: "lastStage",
    title: "آخرین مسیر",
    render: ({ rowData }) => lastStageText(rowData),
  },
  {
    field: "createdAt",
    title: "تاریخ ثبت",
    hasDateFormatter: true,
  },
  {
    field: "ac",
    title: "عملیات",
    hasFullSize: true,
    width: 120,
    render: () => (
      <TableMenuAction
        items={[
          {
            id: "view",
            label: "بازگردانی به لیست فرصت‌های فروش",
          },
          {
            id: "delete",
            label: "حذف کامل",
            tone: "danger",
            icon: IconTrashBin,
          },
        ]}
        ariaLabel="lost-opportunity-action"
      />
    ),
  },
];

const mobile: MobileCardConfig<SalesOpLostItem> = {
  title: { field: "title" },
  subtitle: {
    field: "customerName",
    label: "مشتری",
    render: ({ rowData }) => rowData.customerName || "—",
  },
  summary: [
    {
      label: "ارزش تقریبی",
      field: "approximateValueToman",
      render: ({ rowData }) =>
        formatCompactPrice(rowData.approximateValueToman ?? 0),
    },
    {
      label: "آخرین مسیر",
      field: "lastStage",
      render: ({ rowData }) => lastStageText(rowData),
    },
    { type: "divider" },
    {
      label: "تاریخ ثبت",
      field: "createdAt",
      cols: 2,
      hasDateFormatter: true,
    },
  ],
  expanded: [
    {
      label: "شماره تماس",
      field: "customerPhone",
      render: ({ rowData }) => rowData.customerPhone || "—",
    },
    {
      label: "مسئول",
      field: "ownerName",
      render: ({ rowData }) => rowData.ownerName || "—",
    },
  ],
};

/** فیلترها در state لیست‌کانتینر نگه داشته و به‌صورت query param به سرور ارسال می‌شوند */
const LostOpportunitiesFilters = ({ onBack }: FiltersProps) => {
  const { filters, setFilters } = useListContainer();

  const sort: SortOption = filters.sortDir === "asc" ? "oldest" : "newest";

  return (
    <div className="gap-16x flex w-full min-w-0 flex-col justify-between lg:flex-row lg:items-center">
      <div className="gap-16x flex w-full min-w-0 flex-col sm:flex-row sm:items-center lg:w-auto lg:justify-end">
        <SortToggle
          title="تاریخ ثبت"
          sort={sort}
          SortItems={SORT_CYCLE}
          isActive={sort === "oldest"}
          onChange={(next) =>
            setFilters(
              {
                sortBy: SORT_FIELD,
                sortDir: next === "oldest" ? "asc" : "desc",
              },
              "add",
            )
          }
        />
        <SearchBar
          searchPlaceHolder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
          className="w-full min-w-0 xl:min-w-[420px]"
          search={
            typeof filters.search === "string" ? filters.search : undefined
          }
          onSearchChange={(search) => setFilters({ search }, "add")}
          clear
        />
      </div>
      <Button
        color="ghost"
        iconLeft={<IconArrowLeft />}
        onPress={onBack}
        className="w-full lg:w-fit"
      >
        لیست فرصت‌های فروش
      </Button>
    </div>
  );
};

const LostOpportunities = ({ onBack, customerId }: Props) => {
  const params = useMemo(
    () => (customerId ? { customerId } : undefined),
    [customerId],
  );

  return (
    <ListContainer
      url={GetApi.salesOpLost.url}
      queryKey={GetApi.salesOpLost.key}
      defaultPageSize={PAGE_SIZE}
      params={params}
    >
      <div className="gap-16x flex w-full max-w-full min-w-0 flex-col overflow-x-hidden">
        <LostOpportunitiesFilters onBack={onBack} />
        <TableResponsive
          columns={columns}
          className="w-full max-w-full min-w-0"
          title="فرصت‌های از دست‌رفته"
          mobile={mobile}
          emptyState={{
            title: "فرصت از دست‌رفته‌ای ثبت نشده",
            subtitle: "وقتی فرصتی از دست برود، اینجا نمایش داده می‌شود.",
          }}
        />
      </div>
    </ListContainer>
  );
};

export default LostOpportunities;