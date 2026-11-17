"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import TablePagination from "st/components/Table/TableRelated/TablePagination";

type BlogPaginationProps = {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
};

const BlogPagination = ({
  currentPage,
  totalItems,
  itemsPerPage,
}: BlogPaginationProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (page === 1) {
      params.delete("page");
    } else {
      params.set("page", String(page));
    }

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    document.getElementById("all-blogs")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="w-full">
      <TablePagination
        title="مقاله"
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        currentPage={currentPage}
        onPageChange={handlePageChange}
        placement="inline"
      />
    </div>
  );
};

export default BlogPagination;
