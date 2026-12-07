"use client";

import { useListContainer } from "st/components/ListContainer";
import { SearchBar } from "st/components/Table";

export default function ProductPricingFilters({
  isDisabled = false,
}: {
  isDisabled?: boolean;
}) {
  const { filters, setFilters } = useListContainer();

  return (
    <div className="w-full min-w-0 @min-[40rem]:max-w-[24rem]">
      <SearchBar
        search={typeof filters.search === "string" ? filters.search : undefined}
        onSearchChange={(search) => setFilters({ search }, "add")}
        placeholder="جستجو بر اساس عنوان محصول"
        className="w-full min-w-0 flex-none"
        clear
        isDisabled={isDisabled}
      />
    </div>
  );
}
