import React from "react";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { SearchBar, SortToggle } from "st/components/Table";

const PerformaInvoicesFilter = () => {
  return (
    <div className="gap-16x px-16x flex flex-col justify-between lg:flex-row">
      <SearchBar
        className="md:max-w-[500px]"
        placeholder="جستجو با کد پیش‌فاکتور، نام مشتری، شماره تماس، عنوان فرصت فروش ..."
      />
      <div className="gap-8x flex flex-col-reverse items-center sm:flex-row sm:self-start">
        <FilterDropDown
          title="وضعیت: همه وضعیت‌ها"
          className="w-full sm:w-auto sm:max-w-[200px]"
        />
        <SortToggle
          SortItems={["amount_asc", "amount_desc"]}
          className="sm:w-ft w-full"
        />
        <SortToggle className="sm:w-ft w-full" />
      </div>
    </div>
  );
};

export default PerformaInvoicesFilter;
