"use client";

import ListFiltersToolbar, {
  createListFilter,
} from "@/components/ListFiltersToolbar";
import { ADMIN_FAQ_CATEGORIES } from "./faq.meta";

const CATEGORY_FILTER = createListFilter(
  "category",
  "دسته‌بندی: همه موارد",
  ADMIN_FAQ_CATEGORIES,
);

const AdminFaqFilter = () => (
  <ListFiltersToolbar
    searchPlaceholder="جستجو براساس کلمه کلیدی ..."
    filters={[CATEGORY_FILTER]}
    sortFilterKey="sort"
  />
);

export default AdminFaqFilter;
