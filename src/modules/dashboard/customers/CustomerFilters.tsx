import React from "react";
import Badge from "st/components/Badge";
import { SearchBar, SortToggle } from "st/components/Table";
import Tag from "st/components/Tag";

const CustomerFilters = () => {
  const badgeFilters = [
    { id: "all", label: "همه" },
    { id: "new", label: "جدید" },
    {
      id: "mostProject",
      label: "بیشترین پروژه",
    },
  ];

  return (
    <div className="gap-32x  flex flex-col justify-between lg:flex-row">
      <div className="gap-16x flex flex-col xl:flex-row">
        <SearchBar
          placeholder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
          className="xl:min-w-[250px] 2xl:min-w-[420px]"
        />
        <div className="gap-8x flex flex-col sm:flex-row">
          <SortToggle title="تاریخ ثبت‌نام" />
          <SortToggle title="آخرین تعامل" />
        </div>
      </div>
      <div className="gap-12x sm:flex">
        {badgeFilters.map((it) => (
          <Tag key={it.id}>{it.label}</Tag>
        ))}
      </div>
    </div>
  );
};

export default CustomerFilters;
