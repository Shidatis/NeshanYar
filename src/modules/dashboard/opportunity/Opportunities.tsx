"use client";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import BoardDemo, {
  type BoardDemoHandle,
  type OpportunityBoardItem,
} from "@/modules/dashboard/components/BoardDemo";
import SetupChecklist from "@/modules/dashboard/components/SetupChecklist";
import { AddSaleChanceFormContent } from "@/modules/dashboard/customers/details/components/AddSaleChanceFormContent";
import OpportunityEmptyState from "@/modules/dashboard/opportunity/OpportunityEmptyState";
import OpportunityFilters from "@/modules/dashboard/opportunity/OpportunityFilters";
import OpportunityKpis from "@/modules/dashboard/opportunity/OpportunityKpis";
import {
  countSalesOpItems,
  type SalesOpColumn,
  type SalesOpFilterParam,
  type SalesOpListItem,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { useOpportunityChecklist } from "@/modules/dashboard/opportunity/useOpportunityChecklist";
import { useSalesOpportunities } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconAdd, IconImport, IconTarget } from "icons";
import { useMemo, useRef, useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { cn } from "st/utils/utils";

const EMPTY_COLUMNS: SalesOpColumn[] = [];

function mapBoardItem(item: SalesOpListItem): OpportunityBoardItem {
  return {
    id: item.id,
    columnId: item.stage,
    title: item.title,
    customer: item.customerName ?? "—",
    phone: item.customerPhone ?? "",
    price: item.approximateValueToman ?? 0,
    sellerName: item.ownerName ?? "—",
    status: "",
    nextStep: item.nextAction?.trim() || "—",
  };
}

const CHECKLIST_ITEMS = [
  { id: "signup", label: "ورود و ثبت‌نام به پلتفرم" },
  { id: "first-opportunity", label: "ثبت اولین فرصت فروش" },
  { id: "excel-upload", label: "بارگذاری فرصت‌های فروش از اکسل" },
  { id: "pipeline-tour", label: "مشاهده تور آشنایی با پایپ‌لاین" },
] as const;

const Opportunities = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<SalesOpFilterParam>("all");
  const tutorialRef = useModalRef();
  const boardRef = useRef<BoardDemoHandle>(null);
  const {
    open: checklistOpen,
    openChecklist,
    closeChecklist,
    toggleItem,
    isCompleted,
  } = useOpportunityChecklist();

  const { list, isLoading, isFetching } = useSalesOpportunities({
    search,
    filter,
  });

  const summary = list?.summary;
  const filterCounts = list?.filterCounts;
  const columns = list?.columns ?? EMPTY_COLUMNS;

  const boardItems = useMemo(
    () => columns.flatMap((column) => (column.items ?? []).map(mapBoardItem)),
    [columns],
  );

  const boardColumns = useMemo(
    () =>
      columns.map((column) => ({
        id: column.stage,
        title: column.label,
      })),
    [columns],
  );

  const isFiltered = Boolean(search) || filter !== "all";
  const totalItems =
    filterCounts?.all ?? summary?.activeCount ?? countSalesOpItems(columns);
  const isEmpty =
    !isLoading && !isFiltered && totalItems === 0 && boardItems.length === 0;
  const showBoard = !isEmpty;

  const checklistItems = useMemo(
    () =>
      CHECKLIST_ITEMS.map((item) => ({
        ...item,
        completed: isCompleted(item.id),
      })),
    [isCompleted],
  );

  const openAddOpportunity = () => {
    if (isEmpty) {
      tutorialRef.current.open();
      return;
    }
    setIsFormOpen(true);
  };

  return (
    <>
      <div className="gap-8x p-16x sticky top-0 z-10 flex flex-col bg-white shadow sm:hidden">
        <div className="gap-8x flex ">
          <Button variant="outlined" color="primary" className="w-full">
            بارگذاری فایل اکسل
          </Button>
          <Button className="w-full" onPress={openAddOpportunity}>
            افزودن فرصت فروش
          </Button>
        </div>
        {!checklistOpen && (
          <Button
            color="ghost"
            className="border-border-subtle hidden w-full border sm:block"
            onPress={openChecklist}
          >
            مشاهده چک‌لیست
          </Button>
        )}
      </div>

      <div className="gap-16x p-16x grid max-w-full min-w-0">
        {!checklistOpen && (
          <Button
            color="ghost"
            className="border-border-subtle  w-full border sm:hidden"
            onPress={openChecklist}
          >
            مشاهده چک‌لیست
          </Button>
        )}
        <div className="gap-16x flex flex-col justify-between xl:flex-row xl:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconTarget />
              <h5 className="heading-b5">فرصت‌های فروش</h5>
            </div>
            <p className="body-base">
              مدیریت قیف فروش و پیشبرد پرونده‌ها بر اساس مسیر ۶ مرحله‌ای مشتری
              تا مرحله ۳ یعنی تصمیم و خرید.
            </p>
          </div>

          {/* Desktop: only excel + add in header — never stack lost/checklist here */}
          <div className="gap-8x sm:gap-16x hidden   flex-wrap  items-center sm:flex">
            <Button
              iconLeft={<IconImport className="shrink-0" />}
              variant="outlined"
              color="primary"
            >
              بارگذاری فایل اکسل
            </Button>
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddOpportunity}
            >
              افزودن فرصت فروش
            </Button>
            {/* Desktop checklist — separate from header action pair */}
            {!checklistOpen && (
              <Button
                color="ghost"
                onPress={openChecklist}
                className="border-border-subtle px-16x hidden w-fit border sm:inline-flex"
              >
                مشاهده چک‌لیست
              </Button>
            )}
          </div>
        </div>

        <OpportunityKpis
          activeCount={summary?.activeCount}
          funnelValue={
            summary?.pipelineValueToman != null
              ? formatCompactPrice(summary.pipelineValueToman)
              : undefined
          }
          needsFollowUp={summary?.needsFollowUpCount}
          readyToConvert={summary?.readyToConvertCount}
        />

        {isEmpty ? (
          <div
            className={cn(
              "gap-32x lg:gap-64x flex w-full flex-col items-center lg:flex-row lg:items-center lg:justify-center",
            )}
          >
            {checklistOpen && (
              <SetupChecklist
                className="w-full shrink-0 lg:w-auto lg:max-w-sm"
                items={checklistItems}
                onClose={closeChecklist}
                onToggleItem={toggleItem}
              />
            )}
            <OpportunityEmptyState className="min-w-0 flex-1" />
          </div>
        ) : (
          <div className="gap-32x flex w-full max-w-full min-w-0 flex-col">
            {checklistOpen && (
              <SetupChecklist
                className="w-full max-w-lg self-center lg:self-stretch"
                items={checklistItems}
                onClose={closeChecklist}
                onToggleItem={toggleItem}
              />
            )}
            <OpportunityFilters
              search={search}
              onSearchChange={setSearch}
              activeFilter={filter}
              onFilterChange={setFilter}
              counts={filterCounts}
            />
            {showBoard && (
              <Button
                color="secondary"
                className="rounded-8r h-44x bg-secondary-500 w-full justify-center text-center text-white sm:w-auto sm:self-start"
                onPress={() => boardRef.current?.openLost()}
              >
                مشاهده فرصت‌های از دست‌رفته
              </Button>
            )}
            {isLoading ? (
              <p className="body-base text-font-neutral py-32x text-center">
                در حال دریافت فرصت‌های فروش...
              </p>
            ) : (
              <div
                className={cn(
                  "max-w-full min-w-0 transition-opacity",
                  isFetching && "opacity-70",
                )}
              >
                <BoardDemo
                  ref={boardRef}
                  items={boardItems}
                  columns={boardColumns}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <AddSaleChanceTutorialModal ref={tutorialRef} />

      <ResponsiveModal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        modalClassName="max-w-xl!"
        desktopModalClassName="w-[550px]"
      >
        <AddSaleChanceFormContent onCancel={() => setIsFormOpen(false)} />
      </ResponsiveModal>
    </>
  );
};

export default Opportunities;
