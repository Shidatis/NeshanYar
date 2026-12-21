"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { SearchBar, SortToggle } from "st/components/Table";

const BlogFilter = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.get("search") ?? undefined;
  const sort = searchParams.get("sort") === "oldest" ? "oldest" : "newest";

  const updateQuery = useCallback(
    (key: "search" | "sort", value?: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const normalizedValue = value?.trim();

      if (!normalizedValue || (key === "sort" && normalizedValue === "newest")) {
        params.delete(key);
      } else {
        params.set(key, normalizedValue);
      }

      params.delete("page");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  return (
    <div className="lg:gap-32x gap-16x flex flex-col sm:flex-row ">
      <SearchBar
        search={search}
        onSearchChange={(value) => updateQuery("search", value)}
        placeholder="جستجو در مقالات"
        groupClassName="rounded-full!"
        clear
      />
      <SortToggle sort={sort} onChange={(value) => updateQuery("sort", value)} />
    </div>
  );
};

export default BlogFilter;
