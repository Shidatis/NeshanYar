import type {
  BoardDemoColumn,
  OpportunityBoardItem,
} from "@/modules/dashboard/components/BoardDemo";
import type { SalesOpColumn, SalesOpListItem } from "./opportunity.types";

export function toBoardItem(item: SalesOpListItem): OpportunityBoardItem {
  return {
    id: item.id,
    columnId: item.stage,
    title: item.title,
    customer: item.customerName ?? "—",
    phone: item.customerPhone ?? "",
    price: item.approximateValueToman ?? 0,
    sellerName: item.ownerName ?? "—",
    status: "",
    nextStep: item.nextAction?.trim() || "—",
    lastFollowUpAt: item?.lastFollowUpAt,
  };
}

export function toBoardColumn(column: SalesOpColumn): BoardDemoColumn {
  return { id: column.stage, title: column.label };
}

export const toBoardItems = (columns: SalesOpColumn[]) =>
  columns.flatMap((column) => (column.items ?? []).map(toBoardItem));

export const toBoardColumns = (columns: SalesOpColumn[]) =>
  columns.map(toBoardColumn);
