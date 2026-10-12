"use client";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import ImportSaleChancesModal from "@/components/modals/ImportSaleChancesModal";
import SalesOpportunitiesTourModal from "@/components/modals/SalesOpportunitiesTourModal";
import BoardDemo from "@/modules/dashboard/components/BoardDemo";
import SetupChecklist from "@/modules/dashboard/components/SetupChecklist";
import { AddSaleChanceFormContent } from "@/modules/dashboard/customers/details/components/AddSaleChanceFormContent";
import LostOpportunities from "@/modules/dashboard/customers/details/components/LostOpportunities";
import OpportunityEmptyState from "@/modules/dashboard/opportunity/OpportunityEmptyState";
import OpportunityFilters from "@/modules/dashboard/opportunity/OpportunityFilters";
import OpportunityKpis from "@/modules/dashboard/opportunity/OpportunityKpis";
import {
  countSalesOpItems,
  type SalesOpColumn,
  type SalesOpFilterParam,
} from "@/modules/dashboard/opportunity/opportunity.types";
import {
  toBoardColumns,
  toBoardItems,
} from "@/modules/dashboard/opportunity/salesOpBoard";
import { useOpportunityChecklist } from "@/modules/dashboard/opportunity/useOpportunityChecklist";
import { useSalesOpportunities } from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconAdd, IconImport, IconTarget } from "icons";
import { useMemo, useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { cn } from "st/utils/utils";

const EMPTY_COLUMNS: SalesOpColumn[] = [];

const CHECKLIST_ITEMS = [
  { id: "signup", label: "ورود و ثبت‌نام به پلتفرم" },
  { id: "first-opportunity", label: "ثبت اولین فرصت فروش" },
  { id: "excel-upload", label: "بارگذاری فرصت‌های فروش از اکسل" },
  { id: "pipeline-tour", label: "مشاهده تور آشنایی با پایپ‌لاین" },
] as const;

const formatPipelineValue = (valueToman?: number | null) =>
  valueToman != null ? formatCompactPrice(valueToman) : undefined;

const Opportunities = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<SalesOpFilterParam>("all");
  const tutorialRef = useModalRef();
  const importRef = useModalRef();
  const tourRef = useModalRef();
  const [view, setView] = useState<"board" | "lost">("board");
  const isLostView = view === "lost";
  const {
    open: isChecklistOpen,
    openChecklist,
    closeChecklist,
    toggleItem,
    isCompleted,
  } = useOpportunityChecklist();

  const { list, isLoading, isFetching, dataUpdatedAt } = useSalesOpportunities({
    search,
    filter,
  });

  const summary = list?.summary;
  const filterCounts = list?.filterCounts;
  const columns = list?.columns ?? EMPTY_COLUMNS;

  const boardItems = useMemo(() => toBoardItems(columns), [columns]);
  const boardColumns = useMemo(() => toBoardColumns(columns), [columns]);

  const checklistItems = useMemo(
    () =>
      CHECKLIST_ITEMS.map((item) => ({
        ...item,
        completed: isCompleted(item.id),
      })),
    [isCompleted],
  );

  const hasActiveFilter = Boolean(search) || filter !== "all";
  const totalOpportunityCount =
    filterCounts?.all ?? summary?.activeCount ?? countSalesOpItems(columns);
  const isPipelineEmpty =
    !isLoading &&
    !hasActiveFilter &&
    totalOpportunityCount === 0 &&
    boardItems.length === 0;

  const openAddOpportunity = () => {
    if (isPipelineEmpty) {
      tutorialRef.current.open();
      return;
    }
    setIsFormOpen(true);
  };

  const handleChecklistItem = (id: string) => {
    if (id === "pipeline-tour") {
      tourRef.current.open();
      return;
    }
    toggleItem(id);
  };

  const renderChecklist = (className: string) =>
    isChecklistOpen && (
      <SetupChecklist
        className={className}
        items={checklistItems}
        onClose={closeChecklist}
        onToggleItem={handleChecklistItem}
      />
    );

  return (
    <>
      <div className="gap-8x p-16x sticky top-0 z-10 flex flex-col bg-surface-defaultWhite shadow sm:hidden">
        <div className="gap-8x flex ">
          <Button
            variant="outlined"
            color="primary"
            className="w-full"
            onPress={() => importRef.current.open()}
          >
            بارگذاری فایل اکسل
          </Button>
          <Button className="w-full" onPress={openAddOpportunity}>
            افزودن فرصت فروش
          </Button>
        </div>
        {!isChecklistOpen && (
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
        {!isChecklistOpen && (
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
              مدیریت قیف فروش و پیشبرد پرونده‌ها بر اساس ۳ مسیر اصلی آگاهی تا
              تصمیم و خرید.
            </p>
          </div>

          {/* دسکتاپ: فقط اکسل + افزودن (و چک‌لیست جدا) در هدر */}
          <div className="gap-8x sm:gap-16x hidden   flex-wrap  items-center sm:flex">
            {!isChecklistOpen && (
              <Button
                color="ghost"
                onPress={openChecklist}
                className="border-border-subtle px-16x hidden w-fit border sm:inline-flex"
              >
                مشاهده چک‌لیست
              </Button>
            )}
            <Button
              iconLeft={<IconImport className="shrink-0" />}
              variant="outlined"
              color="primary"
              onPress={() => importRef.current.open()}
            >
              بارگذاری فایل اکسل
            </Button>
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddOpportunity}
            >
              افزودن فرصت فروش
            </Button>
          </div>
        </div>

        <OpportunityKpis
          activeCount={summary?.activeCount}
          funnelValue={formatPipelineValue(summary?.pipelineValueToman)}
          needsFollowUp={summary?.needsFollowUpCount}
          readyToConvert={summary?.readyToConvertCount}
        />

        {isPipelineEmpty ? (
          <div
            className={cn(
              "gap-32x lg:gap-64x flex w-full flex-col items-center lg:flex-row lg:items-center lg:justify-center",
            )}
          >
            {renderChecklist("w-full shrink-0 lg:w-auto lg:max-w-sm")}
            <OpportunityEmptyState className="min-w-0 flex-1" />
          </div>
        ) : (
          <div className="gap-32x flex w-full max-w-full min-w-0 flex-col">
            {renderChecklist("w-full max-w-lg self-center lg:self-stretch")}
            {isLostView ? (
              <LostOpportunities onBack={() => setView("board")} />
            ) : (
              <>
                <OpportunityFilters
                  search={search}
                  onSearchChange={setSearch}
                  activeFilter={filter}
                  onFilterChange={setFilter}
                  counts={filterCounts}
                />
                <Button
                  color="secondary"
                  className="rounded-8r h-44x bg-secondary-500 w-full justify-center text-center text-white sm:w-auto sm:self-start"
                  onPress={() => setView("lost")}
                >
                  مشاهده فرصت‌های از دست‌رفته
                </Button>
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
                      items={boardItems}
                      columns={boardColumns}
                      syncKey={dataUpdatedAt}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <AddSaleChanceTutorialModal ref={tutorialRef} />
      <ImportSaleChancesModal ref={importRef} />
      <SalesOpportunitiesTourModal
        ref={tourRef}
        onFinish={() => {
          if (!isCompleted("pipeline-tour")) toggleItem("pipeline-tour");
        }}
      />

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
