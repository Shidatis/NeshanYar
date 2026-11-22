import { AllTab } from "st/constants/tabular";

export const blogArticleHref = (slug: number | string) =>
  `${AllTab.blog.link}/${encodeURIComponent(slug)}`;

export type BlogListSearchParams = Partial<
  Record<"page" | "search" | "categorySlug" | "sort", string | string[]>
>;

export type BlogListQuery = {
  page: number;
  search?: string;
  categorySlug?: string;
  sort: "newest" | "oldest";
};

const firstValue = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

export function getBlogListQuery(params: BlogListSearchParams): BlogListQuery {
  const pageParam = firstValue(params.page) ?? "";
  const page = /^\d+$/.test(pageParam) ? Number(pageParam) : 1;

  return {
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    search: firstValue(params.search)?.trim() || undefined,
    categorySlug: firstValue(params.categorySlug) || undefined,
    sort: firstValue(params.sort) === "oldest" ? "oldest" : "newest",
  };
}

export function blogListHref({
  page,
  search,
  categorySlug,
  sort,
}: BlogListQuery) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (search) params.set("search", search);
  if (categorySlug) params.set("categorySlug", categorySlug);
  if (sort === "oldest") params.set("sort", sort);

  const query = params.toString();
  return query ? `${AllTab.blog.link}?${query}` : AllTab.blog.link;
}
