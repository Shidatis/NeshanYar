"use client";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import BoardDemo, {
  type BoardDemoHandle,
} from "@/modules/dashboard/components/BoardDemo";
import SetupChecklist, {
  type SetupChecklistItem,
} from "@/modules/dashboard/components/SetupChecklist";
import { AddSaleChanceFormContent } from "@/modules/dashboard/customers/details/components/AddSaleChanceFormContent";
import OpportunityEmptyState from "@/modules/dashboard/opportunity/OpportunityEmptyState";
import OpportunityFilters from "@/modules/dashboard/opportunity/OpportunityFilters";
import OpportunityKpis from "@/modules/dashboard/opportunity/OpportunityKpis";
import { IconAdd, IconImport, IconTarget } from "icons";
import { useMemo, useRef, useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { cn } from "st/utils/utils";

type OpportunityViewState = "empty" | "hasData";

interface OpportunitiesProps {
  state?: OpportunityViewState;
}

const Opportunities = ({ state = "empty" }: OpportunitiesProps) => {
  const [viewState, setViewState] = useState<OpportunityViewState>(state);
  const [checklistOpen, setChecklistOpen] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const tutorialRef = useModalRef();
  const boardRef = useRef<BoardDemoHandle>(null);

  const isEmpty = viewState === "empty";

  const checklistItems: SetupChecklistItem[] = useMemo(
    () => [
      {
        id: "signup",
        label: "ورود و ثبت‌نام به پلتفرم",
        completed: true,
      },
      {
        id: "first-opportunity",
        label: "ثبت اولین فرصت فروش",
        completed: !isEmpty,
        onPress: () => tutorialRef.current.open(),
      },
      {
        id: "excel-upload",
        label: "بارگذاری فرصت‌های فروش از اکسل",
      },
      {
        id: "pipeline-tour",
        label: "مشاهده تور آشنایی با پایپ‌لاین",
      },
    ],
    [isEmpty],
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
      <div className="gap-8x p-16x sticky top-0 z-10 flex flex-wrap bg-white shadow sm:hidden">
        {!isEmpty && (
          <Button
            color="secondary"
            className="w-full"
            onPress={() => boardRef.current?.openLost()}
          >
            مشاهده فرصت‌های از دست رفته
          </Button>
        )}
        {!checklistOpen && (
          <Button
            color="ghost"
            className="border-border-subtle w-full border"
            onPress={() => setChecklistOpen(true)}
          >
            مشاهده چک‌لیست
          </Button>
        )}
        <Button variant="outlined" color="primary" className="w-full">
          بارگذاری اکسل
        </Button>
        <Button className="w-full" onPress={openAddOpportunity}>
          افزودن فرصت فروش
        </Button>
      </div>

      <div className="gap-16x p-16x grid min-w-0">
        <div className="gap-16x flex flex-col justify-between sm:flex-row sm:items-center">
          <div className="gap-8x flex flex-col">
            <div className="gap-8x flex items-center">
              <IconTarget />
              <h5 className="heading-b5">فرصت‌های فروش</h5>
            </div>
            <p className="body-base">
              مدیریت قیف فروش و پیشبرد پرونده‌ها بر اساس مسیر ۶ مرحله‌ای مشتری تا
              مرحله ۳ یعنی تصمیم و خرید.
            </p>
          </div>

          <div className="gap-8x sm:gap-16x hidden flex-wrap items-center justify-end sm:flex">
            {!isEmpty && (
              <Button
                color="secondary"
                onPress={() => boardRef.current?.openLost()}
              >
                مشاهده فرصت‌های از دست رفته
              </Button>
            )}
            {!checklistOpen && (
              <Button
                color="ghost"
                onPress={() => setChecklistOpen(true)}
                className="border-border-subtle px-16x border"
              >
                مشاهده چک‌لیست
              </Button>
            )}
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
          </div>
        </div>

        <OpportunityKpis
          activeCount={isEmpty ? 0 : 1}
          funnelValue={isEmpty ? 0 : 0}
          needsFollowUp={isEmpty ? 0 : 1}
          readyToConvert={isEmpty ? 0 : 0}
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
                onClose={() => setChecklistOpen(false)}
              />
            )}
            <OpportunityEmptyState className="min-w-0 flex-1" />
          </div>
        ) : (
          <div className="gap-32x flex w-full flex-col">
            {checklistOpen && (
              <SetupChecklist
                className="w-full max-w-lg self-center lg:self-stretch"
                items={checklistItems}
                onClose={() => setChecklistOpen(false)}
              />
            )}
            <OpportunityFilters />
            <BoardDemo ref={boardRef} />
          </div>
        )}
      </div>

      <AddSaleChanceTutorialModal
        ref={tutorialRef}
        onSuccess={() => setViewState("hasData")}
      />

      <ResponsiveModal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        modalClassName="max-w-xl!"
        desktopModalClassName="w-[550px]"
      >
        <AddSaleChanceFormContent
          onCancel={() => setIsFormOpen(false)}
          onSuccess={() => setViewState("hasData")}
        />
      </ResponsiveModal>
    </>
  );
};

export default Opportunities;
