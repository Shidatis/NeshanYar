"use client";
import { useOpenOnNewParam } from "@/modules/dashboard/useOpenOnNewParam";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { AllTab } from "st/constants/tabular";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import BoardDemo from "@/modules/dashboard/components/BoardDemo";
import SetupChecklist from "@/modules/dashboard/components/SetupChecklist";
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
import { useModalRef } from "st/hooks/ModalRef";
import { useUserProgress } from "st/store/user";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { cn } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddSaleChanceModal = dynamic(
  () => import("@/components/modals/AddSaleChanceModal"),
  {
    ssr: false,
  },
);
const ImportSaleChancesModal = dynamic(
  () => import("@/components/modals/ImportSaleChancesModal"),
  {
    ssr: false,
  },
);
const SalesOpportunitiesTourModal = dynamic(
  () => import("@/components/modals/SalesOpportunitiesTourModal"),
  {
    ssr: false,
  },
);

const EMPTY_COLUMNS: SalesOpColumn[] = [];

const PIPELINE_TOUR_KEY = "pipeline_tour";

const formatPipelineValue = (valueToman?: number | null) =>
  valueToman != null ? formatCompactPrice(valueToman) : undefined;

const Opportunities = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const [search, setSearch] = useState(urlSearch);
  const [syncedUrlSearch, setSyncedUrlSearch] = useState(urlSearch);
  if (urlSearch !== syncedUrlSearch) {
    setSyncedUrlSearch(urlSearch);
    setSearch(urlSearch);
  }
  const [filter, setFilter] = useState<SalesOpFilterParam>("all");
  const formRef = useModalRef();
  const tutorialRef = useModalRef();
  const importRef = useModalRef();
  const tourRef = useModalRef();
  const isLostView = searchParams.get("view") === "lost";
  const setView = (next: "board" | "lost") => {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "lost") params.set("view", "lost");
    else params.delete("view");
    const query = params.toString();
    router.replace(
      query ? `${AllTab.Opportunity.link}?${query}` : AllTab.Opportunity.link,
    );
  };
  const { hasSalesOpportunity } = useUserProgress();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const {
    checklist,
    isOpen: isChecklistOpen,
    isDismissed: isChecklistDismissed,
    openChecklist,
    closeChecklist,
    markDone,
    isUserCompletable,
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

  const checklistItems = (checklist?.items ?? []).map((item) => ({
    id: item.key,
    label: item.title,
    completed: item.done,
    actionable: isUserCompletable(item.key),
  }));

  const hasActiveFilter = Boolean(search) || filter !== "all";
  const totalOpportunityCount =
    filterCounts?.all ?? summary?.activeCount ?? countSalesOpItems(columns);
  const isPipelineEmpty =
    !isLoading &&
    !hasActiveFilter &&
    totalOpportunityCount === 0 &&
    boardItems.length === 0;

  const openAddOpportunity = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasSalesOpportunity ? formRef : tutorialRef).current.open();
  };
  useOpenOnNewParam(openAddOpportunity, [formRef, tutorialRef]);

  const handleChecklistItem = (id: string) => {
    if (id === PIPELINE_TOUR_KEY) tourRef.current.open();
  };

  const renderChecklist = (className: string) =>
    isChecklistOpen && (
      <SetupChecklist
        className={className}
        title={checklist?.title}
        items={checklistItems}
        onClose={closeChecklist}
        onItemPress={handleChecklistItem}
      />
    );

  return (
    <>
      <div className="gap-8x p-16x bg-surface-defaultWhite sticky top-0 z-50 flex flex-col shadow sm:hidden">
        <div className="gap-8x flex ">
          <Button
            variant="outlined"
            color="primary"
            className="w-full"
            onPress={() => importRef.current.open()}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            بارگذاری فایل اکسل
          </Button>
          <Button
            className="w-full"
            onPress={openAddOpportunity}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            افزودن فرصت فروش
          </Button>
        </div>
      </div>

      <div className="gap-16x p-16x grid max-w-full min-w-0">
        {isChecklistDismissed && (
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
            {isChecklistDismissed && (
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
              planLocked={!canWriteCrm} planFeature="crm"
            >
              بارگذاری فایل اکسل
            </Button>
            <Button
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddOpportunity}
              planLocked={!canWriteCrm} planFeature="crm"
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

        {isLostView ? (
          <div className="gap-32x flex w-full max-w-full min-w-0 flex-col">
            {renderChecklist("w-full max-w-lg self-center lg:self-stretch")}
            <LostOpportunities onBack={() => setView("board")} />
          </div>
        ) : isPipelineEmpty ? (
          <div
            className={cn(
              "gap-32x lg:gap-64x flex w-full flex-col items-center lg:flex-row lg:items-center lg:justify-center",
            )}
          >
            {renderChecklist("w-full shrink-0 lg:w-auto lg:max-w-sm")}
            <div className="gap-16x flex min-w-0 flex-1 flex-col items-center lg:items-start">
              <OpportunityEmptyState className="w-full" />
              <Button
                color="secondary"
                className="rounded-8r h-44x bg-secondary-500 w-full justify-center text-center text-white sm:w-auto"
                onPress={() => setView("lost")}
              >
                مشاهده فرصت‌های از دست‌رفته
              </Button>
            </div>
          </div>
        ) : (
          <div className="gap-32x flex w-full max-w-full min-w-0 flex-col">
            {renderChecklist("w-full max-w-lg self-center lg:self-stretch")}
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
          </div>
        )}
      </div>

      <AddSaleChanceTutorialModal ref={tutorialRef} />
      <ImportSaleChancesModal ref={importRef} />
      <SalesOpportunitiesTourModal
        ref={tourRef}
        onFinish={() => {
          markDone(PIPELINE_TOUR_KEY);
        }}
      />

      <AddSaleChanceModal ref={formRef} />
    </>
  );
};

export default Opportunities;
