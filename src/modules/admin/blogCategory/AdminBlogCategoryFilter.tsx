"use client";

import { useListContainer } from "st/components/ListContainer";
import { SearchBar, SortToggle } from "st/components/Table";

const AdminBlogCategoryFilter = () => {
  const { filters, setFilters } = useListContainer();
  return (
    <div className="gap-16x flex justify-between">
      <SearchBar
        placeholder="جستجو براساس نام یا نامک ..."
        search={filters["search"]}
        onSearchChange={(search) => setFilters({ search }, "add")}
      />
      <div className="gap-16x flex">
        <SortToggle
          SortItems={["active", "deActive"]}
          sort={filters["isActive"] ? "active" : "deActive"}
          onChange={(active) =>
            setFilters(
              {
                isActive: active === "active",
              },
              "add",
            )
          }
        />
        <SortToggle
          sort={filters["sort"]}
          onChange={(sort) => setFilters({ sort }, "add")}
        />
      </div>
    </div>
  );
};

export default AdminBlogCategoryFilter;
