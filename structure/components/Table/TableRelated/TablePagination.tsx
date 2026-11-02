"use client";

import {
  IconAltArrowLeft,
  IconAltArrowRight,
  IconAltDashedArrowLeft,
  IconAltDashedArrowRight,
} from "icons";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { useBreakpoint } from "../hook/tableHook";

const PINNED_FOOTER_ID = "dashboard-pinned-footer";

const PINNED_BAR_ROOM = 72;

const getScrollParent = (el: Element): Element | null => {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      node.scrollHeight > node.clientHeight
    ) {
      return node;
    }
  }
  return null;
};


const useTableInView = () => {
  const [marker, setMarker] = useState<HTMLSpanElement | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const table = marker?.previousElementSibling ?? marker?.parentElement;
    if (!table) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      {
        root: getScrollParent(table),
        rootMargin: isInView ? "0px" : `0px 0px -${PINNED_BAR_ROOM}px 0px`,
      },
    );
    observer.observe(table);
    return () => observer.disconnect();
  }, [marker, isInView]);

  return [setMarker, isInView] as const;
};

export type PaginationPlacement = "pinned" | "inline";

interface TablePaginationProps {
  title?: string;
  totalItems: number;
  itemsPerPage: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  placement?: PaginationPlacement;
}

const TablePagination = ({
  title,
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
  placement = "pinned",
}: TablePaginationProps) => {
  const breakpoint = useBreakpoint();
  const isMobile = breakpoint === "xs" || breakpoint === "sm";
  const [footerEl, setFooterEl] = useState<HTMLElement | null>(null);
  const [footerReady, setFooterReady] = useState(false);
  const [setMarker, isTableInView] = useTableInView();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFooterEl(document.getElementById(PINNED_FOOTER_ID));
    setFooterReady(true);
  }, []);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);
  const itemsOnCurrentPage = Math.max(0, endItem - startItem + 1);
  const label = title ? `نمایش ${title}` : "نمایش";

  const bar = isMobile ? (
    <div
      className={cn(
        "flex shrink-0 items-center justify-between",
        placement === "pinned"
          ? "bg-surface-defaultWhite border-border-subtle px-16x py-12x border-t"
          : "mt-16x p-24x",
      )}
    >
      <Button
        variant="admin"
        color="ghost"
        size={placement === "pinned" ? "md" : "lg"}
        isDisabled={currentPage <= 1}
        onPress={() => goToPage(currentPage - 1)}
        iconRight={
          <IconAltArrowRight
            width={placement === "pinned" ? 20 : 24}
            height={placement === "pinned" ? 20 : 24}
          />
        }
      >
        قبلی
      </Button>
      <Button
        variant="admin"
        color="ghost"
        size={placement === "pinned" ? "md" : "lg"}
        isDisabled={currentPage >= totalPages}
        onPress={() => goToPage(currentPage + 1)}
        iconLeft={
          <IconAltArrowLeft
            width={placement === "pinned" ? 20 : 24}
            height={placement === "pinned" ? 20 : 24}
          />
        }
      >
        بعدی
      </Button>
    </div>
  ) : (
    <div
      className={cn(
        "px-16x py-12x flex shrink-0 items-center justify-between gap-16x",
        placement === "pinned"
          ? "bg-surface-defaultWhite border-border-subtle border-t"
          : "mt-16x",
      )}
    >
      <p className="body-base text-font-default">
        {label}: {String(itemsOnCurrentPage)} از {String(totalItems)}
      </p>
      <div className="gap-8x flex items-center">
        <Button
          variant="default"
          color="ghost"
          size="md"
          isDisabled={currentPage <= 1}
          onPress={() => goToPage(currentPage - 1)}
          iconRight={<IconAltDashedArrowRight width={20} height={20} />}
        >
          قبلی
        </Button>
        <span className="bg-primary-500 text-font-inverse flex body-base size-8 shrink-0 items-center justify-center rounded-full text-sm">
          {String(currentPage)}
        </span>
        <Button
          variant="default"
          color="ghost"
          size="md"
          isDisabled={currentPage >= totalPages}
          onPress={() => goToPage(currentPage + 1)}
          iconLeft={<IconAltDashedArrowLeft width={20} height={20} />}
        >
          بعدی
        </Button>
      </div>
    </div>
  );

  if (placement === "pinned") {
    if (!footerReady) return null;
    if (footerEl) {
      return (
        <>
          <span ref={setMarker} hidden />
          {createPortal(
            <div hidden={!isTableInView}>{bar}</div>,
            footerEl,
          )}
        </>
      );
    }
  }

  return bar;
};

export default TablePagination;
