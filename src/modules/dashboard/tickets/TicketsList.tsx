"use client";

import EmptyCard from "@/components/EmptyCard";
import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import TableMenuAction from "@/components/TableMenuAction";
import { IconForbiddenCircle } from "icons";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Button from "st/components/Button";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import {
  TableResponsive,
  type Column,
  type MobileCardConfig,
} from "st/components/Table";
import { AllTab } from "st/constants/tabular";
import TicketStatusBadge from "./TicketStatusBadge";
import { MOCK_TICKETS } from "./tickets.mock";
import {
  formatTicketUpdatedAt,
  TICKET_CATEGORY_LABEL,
  TICKET_PRIORITY_META,
  TICKET_STATUS_META,
  type Ticket,
  type TicketsResponse,
} from "./ticket.types";

const toOptions = (meta: Record<string, string | { label: string }>) =>
  Object.entries(meta).map(([id, value]) => ({
    id,
    label: typeof value === "string" ? value : value.label,
  }));

const TICKET_FILTERS = [
  createListFilter(
    "status",
    "وضعیت: همه وضعیت‌ها",
    toOptions(TICKET_STATUS_META),
  ),
  createListFilter(
    "category",
    "دسته‌ها: همه دسته‌ها",
    toOptions(TICKET_CATEGORY_LABEL),
  ),
  createListFilter(
    "priority",
    "اولویت: همه اولویت‌ها",
    toOptions(TICKET_PRIORITY_META),
  ),
];

const FILTER_KEYS = ["search", ...TICKET_FILTERS.map(({ key }) => key)];

const PAGE_SIZE = 10;
/** `sortDir: "desc"` is the default, so only search and the dropdowns count as filters. */
const DEFAULT_FILTERS = { sortDir: "desc" };

/** No tickets API yet: the list shows mock rows and fires no request. */
const MOCK_TICKETS_RESPONSE: TicketsResponse = {
  data: { items: MOCK_TICKETS, total: MOCK_TICKETS.length },
};

const BrandText = ({ children }: { children: string }) => (
  <span className="text-font-brand">{children}</span>
);

const PriorityText = ({ ticket }: { ticket: Ticket }) => {
  const { label, className } = TICKET_PRIORITY_META[ticket.priority];
  return <span className={className}>{label}</span>;
};

/** Shows the empty card instead of the list when no ticket exists yet (no search/filter). */
const TicketsListContent = ({ children }: { children: ReactNode }) => {
  const { data, isLoading, isError, filters } = useListContainer();
  const hasSearchOrFilter = FILTER_KEYS.some((key) =>
    Boolean(String(filters[key] ?? "").trim()),
  );
  const isEmpty =
    !isLoading &&
    !isError &&
    !hasSearchOrFilter &&
    !(data as TicketsResponse | undefined)?.data?.items?.length;

  if (isEmpty) {
    return (
      <EmptyCard
        title="هنوز تیکتی ثبت نشده است"
        description="هر زمان سوال، مشکل یا پیشنهادی داشتید، با ایجاد تیکت جدید آن را با تیم پشتیبانی تابلویار در میان بگذارید و وضعیت پاسخ‌ها را در این بخش پیگیری کنید."
      />
    );
  }

  return (
    <>
      <ListFiltersToolbar
        searchPlaceholder="جستجو بر اساس شماره تیکت، کلمه کلیدی ..."
        filters={TICKET_FILTERS}
      />
      {children}
    </>
  );
};

/** لیست تیکت‌ها؛ جستجو، فیلترها، مرتب‌سازی و صفحه‌بندی سمت سرور */
const TicketsList = () => {
  const router = useRouter();
  const openDetails = (ticket: Ticket) =>
    router.push(AllTab.ticketDetail.link(ticket.id));

  // No close endpoint yet, so «بستن تیکت» stays disabled.
  const columns: Column<Ticket>[] = [
    {
      field: "code",
      title: "شناسه",
      maxWidth: 110,
      render: ({ rowData }) => <BrandText>{`#${rowData.code}`}</BrandText>,
    },
    {
      field: "subject",
      title: "موضوع تیکت",
      hasFullSize: true,
      render: ({ rowData }) => (
        <span className="text-font-brand truncate" title={rowData.subject}>
          {rowData.subject}
        </span>
      ),
    },
    {
      field: "category",
      title: "دسته‌بندی",
      hasFullSize: true,
      render: ({ rowData }) => (
        <BrandText>{TICKET_CATEGORY_LABEL[rowData.category]}</BrandText>
      ),
    },
    {
      field: "priority",
      title: "اولویت",
      render: ({ rowData }) => <PriorityText ticket={rowData} />,
    },
    {
      field: "status",
      title: "وضعیت",
      render: ({ rowData }) => <TicketStatusBadge status={rowData.status} />,
    },
    {
      field: "updatedAt",
      title: "آخرین بروزرسانی",
      render: ({ rowData }) => (
        <BrandText>{formatTicketUpdatedAt(rowData.updatedAt)}</BrandText>
      ),
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      hasFullSize: true,
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="ticket-action"
          items={[
            {
              id: "details",
              label: "مشاهده جزئیات تیکت",
              onAction: () => openDetails(rowData),
            },
            ...(rowData.status === "closed"
              ? []
              : [
                  {
                    id: "close",
                    label: "بستن تیکت",
                    tone: "danger" as const,
                    icon: IconForbiddenCircle,
                    isDisabled: true,
                  },
                ]),
          ]}
        />
      ),
    },
  ];

  const mobileCard: MobileCardConfig<Ticket> = {
    badge: (row) => (
      <TicketStatusBadge
        status={row.status}
        variant="outlined"
        size="md"
        className="w-full justify-center"
      />
    ),
    title: { field: "subject" },
    subtitle: {
      label: "آخرین بروزرسانی",
      field: "updatedAt",
      render: ({ rowData }) => formatTicketUpdatedAt(rowData.updatedAt),
    },
    summary: [
      {
        label: "شناسه",
        field: "code",
        render: ({ rowData }) => <BrandText>{`#${rowData.code}`}</BrandText>,
      },
      {
        label: "دسته‌بندی",
        field: "category",
        render: ({ rowData }) => (
          <BrandText>{TICKET_CATEGORY_LABEL[rowData.category]}</BrandText>
        ),
      },
      { type: "divider" },
      {
        label: "اولویت",
        field: "priority",
        render: ({ rowData }) => <PriorityText ticket={rowData} />,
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
          مشاهده جزئیات تیکت
        </Button>
        {rowData.status !== "closed" && (
          <Button color="error" className="w-full" isDisabled>
            بستن تیکت
          </Button>
        )}
      </div>
    ),
  };

  return (
    <ListContainer
      url=""
      queryKey={["tickets"]}
      initialData={MOCK_TICKETS_RESPONSE}
      defaultPageSize={PAGE_SIZE}
      defaultFilters={DEFAULT_FILTERS}
      enabled={false}
    >
      <TicketsListContent>
        <TableResponsive
          columns={columns}
          rowKey="id"
          mobile={mobileCard}
          filteredEmptyTitle="تیکتی با این مشخصات پیدا نشد"
          filteredEmptyDescription="عبارت جستجو یا فیلترها را تغییر دهید."
          className="min-w-0"
        />
      </TicketsListContent>
    </ListContainer>
  );
};

export default TicketsList;
