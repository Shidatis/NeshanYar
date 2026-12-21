"use client";
import dynamic from "next/dynamic";
import { useKeenSlider } from "keen-slider/react";
import "keen-slider/keen-slider.min.css";
import DashboardCard from "@/components/DashboardCard";
import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { getFollowUpType } from "@/components/modals/AddFollowUpModal/followUp.constants";
import { FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE } from "@/components/modals/FollowUpModal/followUpModal.constants";
import type { FollowUpPayload } from "@/components/modals/FollowUpModal/followUpModal.types";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { IconInfoCircle } from "icons";
import Badge, { type IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { resizeObserverPlugin } from "st/components/Slider/resizeObserverPlugin";
import { useDeferredLoading } from "st/components/Table/hook/tableHook";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useSidebarStore } from "st/store/sidebar";
import { useUserProgress } from "st/store/user";
import { cn, toJalali } from "st/utils/utils";
import type {
  DashboardTaskBadge,
  DashboardTaskRelatedType,
  DashboardTodayTask,
} from "./dashboard.types";
import splitStyles from "./OpportunityActionSplitButton.module.css";
import { useDashboard } from "./useDashboard";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddCustomerModal = dynamic(
  () => import("@/components/modals/AddCustomerModal"),
  {
    ssr: false,
  },
);
const FollowUpModal = dynamic(
  () => import("@/components/modals/FollowUpModal/FollowUpModal"),
  {
    ssr: false,
  },
);

const AddSaleChanceModal = dynamic(
  () => import("@/components/modals/AddSaleChanceModal"),
  {
    ssr: false,
  },
);

const EMPTY_STATE_CONTENT = {
  first: {
    title: "کارهای امروز شما اینجا نمایش داده می‌شود",
    description:
      "برای شروع، اولین مشتری یا فرصت فروش خود را ثبت کنید تا کارهای مهم و پیگیری‌های شما به‌صورت خودکار در این بخش نمایش داده شوند.",
  },
  empty: {
    title: "هنوز کاری برای امروز ندارید",
    description:
      "با ثبت پیگیری یا تعیین اقدام بعدی برای مشتری‌ها و پروژه‌ها، کارهای مهم شما در اینجا نمایش داده می‌شوند.",
  },
} as const;

const BADGE_COLORS: Record<DashboardTaskBadge, IBadgeColor> = {
  high_priority: "error",
  overdue: "warning",
};

const RELATED_TYPES: Record<
  DashboardTaskRelatedType,
  {
    label: string;
    title: (task: DashboardTodayTask) => string;
    link: (task: DashboardTodayTask) => string;
  }
> = {
  sales_opportunity: {
    label: "مشاهده فرصت فروش",
    title: (task) => task.salesOpportunityTitle,
    link: (task) => AllTab.opportunityDetail.link(task.salesOpportunityId),
  },
};

const formatDueAt = ({ dueAt, badge }: DashboardTodayTask) => {
  const { date, time } = toJalali(dueAt, true, true);
  return badge === "overdue"
    ? `تاریخ اجرا: ${date}`
    : `تاریخ اجرا: امروز ٬ ساعت: ${time}`;
};

const InfoIcon = () => (
  <div className="rounded-12r border-border-brand bg-surface-brandSubtle p-8x flex size-[50px] shrink-0 items-center justify-center border border-dashed">
    <IconInfoCircle
      className="text-font-brand"
      color=""
      width={32}
      height={32}
    />
  </div>
);

type OnFollowUp = (task: DashboardTodayTask) => void;

const ActionFollowUpSplitButton = ({
  onFollowUp,
  onActionDetail,
  isFollowUpDisabled,
}: {
  onFollowUp: () => void;
  onActionDetail: () => void;
  isFollowUpDisabled?: boolean;
}) => (
  <div className={splitStyles.buttons}>
    <button
      type="button"
      className="body-base leading-none"
      onClick={onActionDetail}
    >
      <span>جزئیات اقدام</span>
    </button>
    <button
      type="button"
      onClick={onFollowUp}
      aria-disabled={isFollowUpDisabled || undefined}
      className={
        isFollowUpDisabled
          ? "body-base leading-none cursor-not-allowed opacity-30"
          : "body-base leading-none"
      }
    >
      <span>نتیجه پیگیری</span>
    </button>
  </div>
);

const TaskCard = ({
  task,
  onFollowUp,
  isFollowUpDisabled,
}: {
  task: DashboardTodayTask;
  onFollowUp: OnFollowUp;
  isFollowUpDisabled?: boolean;
}) => {
  const router = useRouter();
  const related = RELATED_TYPES[task.relatedType];

  const openOpportunity = () =>
    router.push(AllTab.opportunityDetail.link(task.salesOpportunityId));

  const openActionDetail = () =>
    router.push(
      AllTab.opportunityActionDetail.link(task.salesOpportunityId, task.id),
    );

  return (
    <div className="gap-12x rounded-12r border-border-subtle bg-surface-defaultWhite p-16x group flex w-full flex-col border md:min-w-0 md:flex-1">
      <div className="flex h-7 w-full items-center justify-start">
        <Badge variant="filled" color={BADGE_COLORS[task.badge]} size="sm">
          {task.badgeLabel}
        </Badge>
      </div>

      <div className="gap-8x text-font-brand flex w-full flex-col text-start">
        <p className="heading-b6">{task.title}</p>
        <p className="body-base text-font-neutral truncate">
          {related.title(task)}
        </p>
        <p className="body-base">{formatDueAt(task)}</p>
      </div>

      <div className="gap-8x flex w-full flex-col">
        <Button
          size="md"
          variant="outlined"
          color="primary"
          className="w-full"
          onPress={openOpportunity}
        >
          مشاهده فرصت فروش
        </Button>
        <ActionFollowUpSplitButton
          onFollowUp={() => onFollowUp(task)}
          onActionDetail={openActionDetail}
          isFollowUpDisabled={isFollowUpDisabled}
        />
      </div>
    </div>
  );
};

const TASKS_PER_PAGE = 4;

function TaskCardSkeleton({ delay = 0 }: { delay?: number }) {
  return (
    <div
      aria-hidden
      className="gap-12x rounded-12r border-border-subtle bg-surface-defaultWhite p-16x flex w-full flex-col border md:min-w-0 md:flex-1"
    >
      <span
        className="table-shimmer rounded-6r h-7 w-24"
        style={{ animationDelay: `${delay}ms` }}
      />
      <div className="gap-8x flex w-full flex-col">
        <span
          className="table-shimmer rounded-6r h-5 w-4/5"
          style={{ animationDelay: `${delay + 40}ms` }}
        />
        <span
          className="table-shimmer rounded-6r h-4 w-3/5"
          style={{ animationDelay: `${delay + 80}ms` }}
        />
        <span
          className="table-shimmer rounded-6r h-4 w-2/5"
          style={{ animationDelay: `${delay + 120}ms` }}
        />
      </div>
      <div className="gap-8x flex w-full flex-col">
        <span
          className="table-shimmer rounded-8r h-9 w-full"
          style={{ animationDelay: `${delay + 160}ms` }}
        />
        <span
          className="table-shimmer rounded-8r h-9 w-full"
          style={{ animationDelay: `${delay + 200}ms` }}
        />
      </div>
    </div>
  );
}

function TodayWorkSkeleton({ gridClassName }: { gridClassName: string }) {
  return (
    <>
      <div
        className="gap-12x flex w-full flex-col md:hidden"
        role="status"
        aria-label="در حال بارگذاری"
      >
        <TaskCardSkeleton />
        <TaskCardSkeleton delay={90} />
      </div>
      <DashboardCard className="bg-surface-dash-today gap-16x rounded-16r p-24x hidden flex-col md:flex">
        <h5 className="heading-b5 text-font-default w-full text-start">
          کارهای امروز
        </h5>
        <div
          className={gridClassName}
          role="status"
          aria-label="در حال بارگذاری"
        >
          {Array.from({ length: TASKS_PER_PAGE }, (_, index) => (
            <TaskCardSkeleton key={index} delay={index * 90} />
          ))}
        </div>
      </DashboardCard>
    </>
  );
}

const toPages = <T,>(items: T[]) =>
  Array.from({ length: Math.ceil(items.length / TASKS_PER_PAGE) }, (_, i) =>
    items.slice(i * TASKS_PER_PAGE, (i + 1) * TASKS_PER_PAGE),
  );

const TaskPagesSlider = ({
  items,
  gridClassName,
  onFollowUp,
  isFollowUpDisabled,
}: {
  items: DashboardTodayTask[];
  gridClassName: string;
  onFollowUp: OnFollowUp;
  isFollowUpDisabled?: boolean;
}) => {
  const pages = toPages(items);
  const [currentPage, setCurrentPage] = useState(0);
  const [sliderRef, instanceRef] = useKeenSlider<HTMLDivElement>(
    {
      rtl: true,
      slides: { perView: 1, spacing: 16 },
      slideChanged: (slider) => setCurrentPage(slider.track.details.rel),
    },
    [resizeObserverPlugin],
  );

  return (
    <div className="gap-16x flex w-full flex-col items-center">
      <div ref={sliderRef} className="keen-slider w-full">
        {pages.map((page) => (
          <div
            key={page[0].id}
            className={cn("keen-slider__slide", gridClassName)}
          >
            {page.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onFollowUp={onFollowUp}
                isFollowUpDisabled={isFollowUpDisabled}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="gap-8x flex items-center">
        {pages.map((page, index) => (
          <button
            key={page[0].id}
            type="button"
            aria-label={`صفحه ${index + 1}`}
            aria-current={index === currentPage}
            onClick={() => instanceRef.current?.moveToIdx(index)}
            className={cn(
              "h-2 cursor-pointer rounded-full transition-all duration-300",
              index === currentPage
                ? "bg-primary-500 w-6"
                : "bg-surface-brandMuted w-2",
            )}
          />
        ))}
      </div>
    </div>
  );
};

const TodayWork = () => {
  const router = useRouter();
  const isCollapsed = useSidebarStore((state) => state.collapsed);
  const customerRef = useModalRef();
  const customerTutorialRef = useModalRef();
  const saleChanceRef = useModalRef();
  const saleChanceTutorialRef = useModalRef();
  const followUpRef = useModalRef();
  const { hasCustomer, hasSalesOpportunity } = useUserProgress();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const [showAllTasks, setShowAllTasks] = useState(false);
  const {
    todayTasks,
    isLoading,
    dataUpdatedAt: todayTaskUpdatedAt,
  } = useDashboard();
  const awaitingTasks = isLoading && todayTasks.length === 0;
  const showTaskSkeleton = useDeferredLoading(awaitingTasks);
  const openAddCustomer = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasCustomer ? customerRef : customerTutorialRef).current.open();
  };
  const openAddSaleChance = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasSalesOpportunity
      ? saleChanceRef
      : saleChanceTutorialRef
    ).current.open();
  };
  const openFollowUp = (task: DashboardTodayTask) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    followUpRef.current.open({
      actionTitle: task.title,
      actionId: task.id,
      opportunityId: task.salesOpportunityId,
      opportunityTitle: task.salesOpportunityTitle,
      actionType: task.type ?? FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE,
      actionTypeLabel:
        task.typeLabel ??
        getFollowUpType(task.type ?? FOLLOW_UP_DEV_DEFAULT_ACTION_TYPE)
          ?.label ??
        undefined,
      customerPhone: task.customerPhone,
      customerId: task.customerId,
      customerName: task.customerName,
      dueAt: task.dueAt,
      owner: task.ownerUserId
        ? { id: task.ownerUserId, label: task.ownerName || task.ownerUserId }
        : undefined,
    } satisfies FollowUpPayload);
  };
  const isFirst = !hasCustomer && !hasSalesOpportunity;
  const content = EMPTY_STATE_CONTENT[isFirst ? "first" : "empty"];

  const renderActions = () => (
    <div className="gap-8x flex shrink-0 flex-wrap items-center">
      <Button
        className="px-16x"
        onPress={
          isFirst ? openAddCustomer : () => router.push(AllTab.Opportunity.link)
        }
        planLocked={isFirst && !canWriteCrm}
        planFeature="crm"
      >
        {isFirst ? "ثبت مشتری" : "ثبت اقدام"}
      </Button>
      {isFirst ? (
        <Button
          color="ghost"
          className="px-16x"
          onPress={openAddSaleChance}
          variant="outlined"
          planLocked={!canWriteCrm} planFeature="crm"
        >
          فرصت فروش
        </Button>
      ) : null}
    </div>
  );

  const hasTasks = todayTasks.length > 0;
  const hasMoreTasks = todayTasks.length > TASKS_PER_PAGE;
  const mobileTasks = showAllTasks
    ? todayTasks
    : todayTasks.slice(0, TASKS_PER_PAGE);
  const gridClassName = cn(
    "gap-16x grid w-full",
    isCollapsed && "grid-cols-2 lg:grid-cols-4",
    "items-start lg:grid-cols-2 2xl:grid-cols-4",
  );

  return (
    <div className="bg-surface-dash-today gap-24x p-24x col-span-2 flex flex-col md:bg-transparent md:p-0 lg:col-span-6">
      <h5 className="heading-b5 text-font-default md:hidden">کارهای امروز</h5>

      {hasTasks ? (
        <>
          <div className="gap-12x flex w-full flex-col md:hidden">
            {mobileTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onFollowUp={openFollowUp}
                isFollowUpDisabled={!canWriteCrm}
              />
            ))}
          </div>
          {hasMoreTasks && !showAllTasks && (
            <Button
              color="ghost"
              className="w-full md:hidden"
              onPress={() => setShowAllTasks(true)}
            >
              مشاهده همه
            </Button>
          )}

          <DashboardCard className="bg-surface-dash-today gap-16x rounded-16r p-24x hidden flex-col md:flex">
            <h5 className="heading-b5 text-font-default w-full text-start">
              کارهای امروز
            </h5>
            {hasMoreTasks ? (
              <TaskPagesSlider
                items={todayTasks}
                gridClassName={gridClassName}
                onFollowUp={openFollowUp}
                isFollowUpDisabled={!canWriteCrm}
                key={todayTaskUpdatedAt}
              />
            ) : (
              <div className={gridClassName} key={todayTaskUpdatedAt}>
                {todayTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onFollowUp={openFollowUp}
                    isFollowUpDisabled={!canWriteCrm}
                  />
                ))}
              </div>
            )}
          </DashboardCard>
        </>
      ) : showTaskSkeleton ? (
        <TodayWorkSkeleton gridClassName={gridClassName} />
      ) : awaitingTasks ? (
        <div className="min-h-48" aria-busy aria-label="در حال بارگذاری" />
      ) : (
        <DashboardCard
          className={cn(
            "gap-24x rounded-16r p-32x md:p-32x flex flex-col",
            "border-border-subtle bg-surface-defaultWhite border",
            "md:bg-surface-dash-today md:items-stretch md:border-0",
          )}
        >
          <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
            کارهای امروز
          </h5>

          <div className="gap-24x hidden w-full items-center lg:flex">
            <InfoIcon />
            <div className="gap-8x flex min-w-0 flex-1 flex-col text-start">
              <h5 className="heading-b5 text-font-default">{content.title}</h5>
              <p className="body-Mbase text-font-default">
                {content.description}
              </p>
            </div>
            {renderActions()}
          </div>

          <div className="gap-24x flex w-full flex-col lg:hidden">
            <InfoIcon />
            <div className="gap-8x flex w-full flex-col text-start">
              <h5 className="heading-b5 text-font-default">{content.title}</h5>
              <p className="body-Mbase text-font-default">
                {content.description}
              </p>
            </div>
            {renderActions()}
          </div>
        </DashboardCard>
      )}

      {/* همیشه mount بماند تا invalidate داشبورد مدال را وسط فلو تایید نکشد */}
      <FollowUpModal ref={followUpRef} />
      <AddCustomerModal ref={customerRef} />
      <AddCustomerTutorialModal ref={customerTutorialRef} />
      <AddSaleChanceModal ref={saleChanceRef} />
      <AddSaleChanceTutorialModal ref={saleChanceTutorialRef} />
    </div>
  );
};

export default TodayWork;
