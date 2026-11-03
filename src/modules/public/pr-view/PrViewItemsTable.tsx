"use client";

import {
  Column,
  MobileComponentType,
  TableResponsiveOffline,
} from "st/components/Table";
import { formatNumber } from "st/utils/parser";

export type PrViewItemRow = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

const PrViewItemMobileCard = ({ item }: MobileComponentType<PrViewItemRow>) => (
  <div className="border-border-subtle rounded-16r overflow-hidden border">
    <div className="bg-surface-brandSubtle p-16x">
      <span className="body-base text-font-brand">{item.description}</span>
    </div>

    <div className="bg-surface-defaultWhite p-16x gap-12x flex flex-col">
      <div className="gap-16x flex">
        <div className="gap-8x flex min-w-0 flex-1 flex-col">
          <span className="body-base text-font-neutral">تعداد</span>
          <span className="body-base text-font-brand">
            {formatNumber(item.quantity)}
          </span>
        </div>
        <div className="gap-8x flex min-w-0 flex-1 flex-col">
          <span className="body-base text-font-neutral">
            مبلغ واحد ( تومان )
          </span>
          <span className="body-base text-font-brand">
            {formatNumber(item.unitPrice)}
          </span>
        </div>
      </div>

      <div className="border-border-subtle border-t" />

      <div className="gap-8x flex flex-col">
        <span className="heading-6 text-font-default">جمع ( تومان )</span>
        <span className="body-base text-font-brand">
          {formatNumber(item.totalPrice)}
        </span>
      </div>
    </div>
  </div>
);

const columns: Column<PrViewItemRow>[] = [
  { field: "description", title: "شرح" },
  {
    field: "quantity",
    title: "تعداد",
    render: ({ value }) => formatNumber(Number(value ?? 0)),
  },
  {
    field: "unitPrice",
    title: "مبلغ واحد ( تومان )",
    render: ({ value }) => formatNumber(Number(value ?? 0)),
  },
  {
    field: "totalPrice",
    title: "جمع ( تومان )",
    render: ({ value }) => formatNumber(Number(value ?? 0)),
  },
];

const PrViewItemsTable = ({ items }: { items: PrViewItemRow[] }) => (
  <TableResponsiveOffline
    columns={columns}
    data={items}
    variant="primary"
    MobileComponent={PrViewItemMobileCard}
    className="min-w-0"
    emptyState={{ title: "قلمی ثبت نشده" }}
  />
);

export default PrViewItemsTable;
