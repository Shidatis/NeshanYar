// import { IconIcAltArrowLeft } from "icons";

import {  IconAltDashedArrowLeft, IconAltDashedArrowRight } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

interface TablePaginationProps {
  title?: string;
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

const TablePagination = ({
  title,
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
}: TablePaginationProps) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;

    onPageChange(page);
  };

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages = new Set<number>();

    pages.add(1);
    pages.add(totalPages);

    pages.add(currentPage);
    if (currentPage - 1 > 1) pages.add(currentPage - 1);
    if (currentPage + 1 < totalPages) pages.add(currentPage + 1);
    if (currentPage - 2 > 1) pages.add(currentPage - 2);
    if (currentPage + 2 < totalPages) pages.add(currentPage + 2);

    let result = Array.from(pages).sort((a, b) => a - b);

    if (result.length > 5) {
      const middle = result.filter((p) => p !== 1 && p !== totalPages);

      middle.sort(
        (a, b) => Math.abs(a - currentPage) - Math.abs(b - currentPage),
      );

      const limitedMiddle = middle.slice(0, 3);

      result = [1, ...limitedMiddle, totalPages].sort((a, b) => a - b);
    }

    return result;
  };

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  const itemsOnCurrentPage = endItem - startItem + 1;
  
  const renderPageNumbers = () => {
    return getVisiblePages().map((page) =>(
      <Button variant="outlined" shape="default" color="ghost" key={page} isDisabled={page > totalPages || totalItems <=  itemsPerPage} onPress={()=>{goToPage(page)}} className={`${currentPage === page && "bg-neutral-200 border-transparent"} px-16x text-font-default border-0`}> {page}</Button>
    ));
  };

  return (
    <div className={cn("",title && "flex flex-col gap-16x md:flex-row md:items-center md:justify-between")}>
      {title && <p className="body-base text-font-inverse">{`نمایش ${title}:  ${itemsOnCurrentPage} از ${totalItems}`}</p>}  
      <div
      className="flex items-center justify-between gap-48x md:justify-center"
      dir="ltr"
    >
      <Button variant="default" shape="default" color="ghost" isDisabled={currentPage === 1} onPress={()=>goToPage(currentPage - 1)} iconRight={<IconAltDashedArrowLeft width={24} height={24} />}> صفحه قبل</Button>
      

      <span className="gap-8x hidden md:flex">{renderPageNumbers()}</span>

      <Button variant="default" shape="default" color="ghost" isDisabled={currentPage >= totalPages} onPress={()=>goToPage(currentPage + 1)} iconLeft={<IconAltDashedArrowRight width={24} height={24} />}> صفحه بعد</Button>
    </div>
    </div>
  );
};

export default TablePagination;
