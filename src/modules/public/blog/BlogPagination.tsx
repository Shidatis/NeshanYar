import { BLOGS_PER_PAGE } from "@/SSRFetchs/blog.service";
import { IconAltDashedArrowLeft, IconAltDashedArrowRight } from "icons";
import Link from "next/link";
import { blogListHref, type BlogListQuery } from "./blogLinks";

type BlogPaginationProps = {
  query: BlogListQuery;
  totalItems: number;
};

const controlClass =
  "bg-surface-default text-font-default body-base rounded-8r gap-8x px-12x focus-ring inline-flex h-9 items-center justify-center border border-transparent";

const BlogPagination = ({ query, totalItems }: BlogPaginationProps) => {
  const { page } = query;
  const totalPages = Math.ceil(totalItems / BLOGS_PER_PAGE);
  const startItem = (page - 1) * BLOGS_PER_PAGE + 1;
  const endItem = Math.min(page * BLOGS_PER_PAGE, totalItems);
  const itemRange = startItem <= endItem ? `${startItem} تا ${endItem}` : "0";
  const pageHref = (target: number) =>
    `${blogListHref({ ...query, page: target })}#all-blogs`;

  return (
    <nav
      aria-label="صفحه‌بندی مقالات"
      className="mt-16x px-16x py-12x flex w-full items-center justify-center gap-16x sm:justify-between"
    >
      <p className="body-base text-font-default hidden sm:block">
        نمایش مقاله: {itemRange} از {totalItems}
      </p>
      <div className="gap-8x flex items-center">
        {page > 1 ? (
          <Link
            href={pageHref(page - 1)}
            className={`${controlClass} hover:border-border-subtle`}
          >
            <IconAltDashedArrowRight aria-hidden width={20} height={20} />
            قبلی
          </Link>
        ) : (
          <span className={`${controlClass} opacity-30`} aria-disabled="true">
            <IconAltDashedArrowRight aria-hidden width={20} height={20} />
            قبلی
          </span>
        )}
        <span
          aria-current="page"
          aria-label={`صفحهٔ ${page} از ${totalPages}`}
          className="bg-primary-500 text-font-inverse body-base flex size-8 shrink-0 items-center justify-center rounded-full text-sm"
        >
          {page}
        </span>
        {page < totalPages ? (
          <Link
            href={pageHref(page + 1)}
            className={`${controlClass} hover:border-border-subtle`}
          >
            بعدی
            <IconAltDashedArrowLeft aria-hidden width={20} height={20} />
          </Link>
        ) : (
          <span className={`${controlClass} opacity-30`} aria-disabled="true">
            بعدی
            <IconAltDashedArrowLeft aria-hidden width={20} height={20} />
          </span>
        )}
      </div>
    </nav>
  );
};

export default BlogPagination;
