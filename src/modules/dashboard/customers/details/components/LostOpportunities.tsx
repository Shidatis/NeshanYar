"use client";

import TableMenuAction from "@/components/TableMenuAction";
import { IconArrowLeft } from "icons";
import { useMemo, useState } from "react";
import Button from "st/components/Button";
import { Column, SearchBar, SortToggle, Table } from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { formatNumber } from "st/utils/parser";
import { toJalali } from "st/utils/utils";

export type LostOpportunityRow = {
  id: string;
  title: string;
  customer: string;
  price: number;
  phone: string;
  sellerName: string;
  lastStage: string;
  createdAt: string;
};

type Props = {
  items: LostOpportunityRow[];
  onBack: () => void;
};

const SORT_CYCLE: SortOption[] = ["newest", "oldest"];
const PAGE_SIZE = 10;

const formatPrice = (price: number) => `${formatNumber(price)} م.ت`;

const LostOpportunities = ({ items, onBack }: Props) => {
  const [search, setSearch] = useState<string | undefined>();
  const [sort, setSort] = useState<SortOption>("newest");
  const [pageNumber, setPageNumber] = useState(1);

  const filteredItems = useMemo(() => {
    const query = search?.trim().toLowerCase() ?? "";
    const next = items.filter((item) => {
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.customer.toLowerCase().includes(query) ||
        item.sellerName.toLowerCase().includes(query) ||
        item.phone.includes(query)
      );
    });

    next.sort((a, b) => {
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return sort === "oldest" ? aTime - bTime : bTime - aTime;
    });

    return next;
  }, [items, search, sort]);

  const pageItems = useMemo(() => {
    const start = (pageNumber - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, pageNumber]);

  const columns: Column<LostOpportunityRow>[] = [
    {
      field: "title",
      title: "عنوان فرصت فروش",
    },
    {
      field: "customer",
      title: "مشتری",
    },
    {
      field: "price",
      title: "ارزش تقریبی",
      render: ({ rowData }) => formatPrice(rowData.price),
    },
    {
      field: "phone",
      title: "شماره تماس",
      responsive: { hideBelow: "lg" },
    },
    {
      field: "sellerName",
      title: "مسئول",
      responsive: { hideBelow: "lg" },
    },
    {
      field: "lastStage",
      title: "آخرین مسیر",
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      render: ({ rowData }) =>
        rowData.createdAt ? toJalali(rowData.createdAt) : "—",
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
              label: "مشاهده فرصت",
            },
          ]}
          ariaLabel="lost-opportunity-action"
        />
      ),
    },
  ];

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      <div className="gap-16x flex flex-col justify-between lg:flex-row lg:items-center">
        <div className="gap-16x flex w-full flex-col sm:flex-row sm:items-center lg:w-auto lg:justify-end">
          <SortToggle
            title="تاریخ ثبت"
            sort={sort}
            SortItems={SORT_CYCLE}
            isActive={sort === "oldest"}
            onChange={(next) => {
              setSort(next);
              setPageNumber(1);
            }}
          />
          <SearchBar
            searchPlaceHolder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
            className="sm:min-w-[280px] xl:min-w-[420px]"
            search={search}
            onSearchChange={(value) => {
              setSearch(value);
              setPageNumber(1);
            }}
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

      <Table
        columns={columns}
        data={pageItems}
        hasPagination
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
        pageSize={PAGE_SIZE}
        totalItems={filteredItems.length}
        title="فرصت‌های از دست‌رفته"
        emptyState={{
          title: "فرصت از دست‌رفته‌ای ثبت نشده",
          subtitle: "وقتی فرصتی از دست برود، اینجا نمایش داده می‌شود.",
        }}
      />
    </div>
  );
};

export default LostOpportunities;
