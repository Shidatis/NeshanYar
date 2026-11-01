"use client";

import { SearchBar, SortToggle } from "st/components/Table";

const BlogFilter = () => {
  return (
    <div className="lg:gap-32x gap-16x flex flex-col sm:flex-row ">
      <SearchBar placeholder="جستجو در مقالات" groupClassName="rounded-full!" />
      <SortToggle />
    </div>
  );
};

export default BlogFilter;
