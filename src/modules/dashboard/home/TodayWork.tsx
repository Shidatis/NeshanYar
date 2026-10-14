"use client";
import dynamic from "next/dynamic";
import DashboardCard from "@/components/DashboardCard";
import AddCustomerModal from "@/components/modals/AddCustomerModal";
import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import React from "react";
import { IconInfoCircle } from "icons";
import Badge, { type IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useSidebarStore } from "st/store/sidebar";
import { useUserProgress } from "st/store/user";
import { cn } from "st/utils/utils";

const AddSaleChanceModal = dynamic(() => import("@/components/modals/AddSaleChanceModal"), {
  ssr: false,
});

type ITodayWorkState = "first" | "completed" | "empty" | "hasData";

const EMPTY_STATE_CONTENT = {
  first: {
    title: "کارهای امروز شما اینجا نمایش داده می‌شود",
    description:
      "برای شروع، اولین مشتری یا فرصت فروش خود را ثبت کنید تا کارهای مهم و پیگیری‌های شما به‌صورت خودکار در این بخش نمایش داده شوند.",
  },
  completed: {
    title: "همه کارهای امروز انجام شد",
    description:
      "فعلاً اقدام ضروری‌ای برای امروز ندارید. کارهای جدید به‌محض نیاز در این بخش نمایش داده می‌شوند.",
  },
  empty: {
    title: "هنوز کاری برای امروز ندارید",
    description:
      "با ثبت پیگیری یا تعیین اقدام بعدی برای مشتری‌ها و پروژه‌ها، کارهای مهم شما در اینجا نمایش داده می‌شوند.",
  },
} as const;

interface ITaskItem {
  badge: string;
  badgeColor: IBadgeColor;
  title: string;
  date: string;
  secondaryAction: string;
}

const TASK_ITEMS: ITaskItem[] = [
  {
    badge: "دارای تاخیر",
    badgeColor: "warning",
    title: "پیگیری تأخیر تولید تابلو سپهر",
    date: "تاریخ اجرا: ۱۴۰۵/۰۶/۱۳",
    secondaryAction: "مشاهده پروژه",
  },
  {
    badge: "دارای تاخیر",
    badgeColor: "warning",
    title: "پاسخ پیش‌فاکتور فروشگاه لوتوس",
    date: "تاریخ اجرا: ۱۴۰۵/۰۶/۱۶",
    secondaryAction: "مشاهده فرصت فروش",
  },
  {
    badge: "اولویت بالا",
    badgeColor: "error",
    title: "ارسال فایل نهایی تابلو پارس‌نور",
    date: "تاریخ اجرا: امروز ٬ ساعت: ۱۰:۳۰ صبح",
    secondaryAction: "مشاهده پروژه",
  },
  {
    badge: "اولویت بالا",
    badgeColor: "error",
    title: "تماس با شرکت آریا درباره پیش‌فاکتور",
    date: "تاریخ اجرا: امروز ٬ ساعت: ۱۰:۳۰ صبح",
    secondaryAction: "مشاهده فرصت فروش",
  },
];

interface ITodayWorkProps {
  state?: ITodayWorkState;
}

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

const TaskCard = ({ item }: { item: ITaskItem }) => (
  <div className="gap-12x rounded-12r border-border-subtle bg-surface-defaultWhite p-16x group flex w-full flex-col border md:min-w-0 md:flex-1">
    <div className="flex h-7 w-full items-center justify-start">
      <Badge variant="filled" color={item.badgeColor} size="sm">
        {item.badge}
      </Badge>
    </div>

    <div className="gap-8x text-font-brand flex w-full flex-col text-start">
      <p className="heading-b6">{item.title}</p>
      <p className="body-base">{item.date}</p>
    </div>

    <div className="gap-8x flex w-full items-center">
      <Button size="md" className="px-16x shrink-0">
        پیگیری
      </Button>
      <Button
        size="md"
        variant="outlined"
        color="primary"
        className="px-16x slow max-w-sm flex-1 shrink-0 group-hover:scale-102"
      >
        {item.secondaryAction}
      </Button>
    </div>
  </div>
);

const TodayWork = ({ state = "first" }: ITodayWorkProps) => {
  const isCollapsed = useSidebarStore((state) => state.collapsed);
  const customerRef = useModalRef();
  const customerTutorialRef = useModalRef();
  const saleChanceRef = useModalRef();
  const saleChanceTutorialRef = useModalRef();
  const { hasCustomer, hasSalesOpportunity } = useUserProgress();

  const openAddCustomer = () =>
    (hasCustomer ? customerRef : customerTutorialRef).current.open();
  const openAddSaleChance = () =>
    (hasSalesOpportunity ? saleChanceRef : saleChanceTutorialRef).current.open();
  const isHasData = state === "hasData";
  const primaryLabel =
    state === "first"
      ? "ثبت مشتری"
      : state === "completed"
        ? "مشاهده پیگیری‌ها"
        : "ثبت پیگیری";

  const content = isHasData ? null : EMPTY_STATE_CONTENT[state];

  const renderActions = () => (
    <div className="gap-8x flex shrink-0 items-center">
      <Button
        className="px-16x"
        onPress={state === "first" ? openAddCustomer : undefined}
      >
        {primaryLabel}
      </Button>
      {state === "first" && (
        <Button
          color="ghost"
          className="px-16x"
          onPress={openAddSaleChance}
          variant="outlined"
        >
          فرصت فروش
        </Button>
      )}
    </div>
  );

  if (isHasData) {
    return (
      <div className="gap-24x p-24x col-span-2 flex flex-col md:p-0 lg:col-span-6">
        {/* Mobile: title outside, cards stacked (no outer card) */}
        <h5 className="heading-b5 text-font-default md:hidden">کارهای امروز</h5>
        <div className="gap-12x flex w-full flex-col md:hidden">
          {TASK_ITEMS.map((item) => (
            <TaskCard key={item.title} item={item} />
          ))}
        </div>

        {/* Tablet/Desktop: gray card with title + row */}
        <DashboardCard className="gap-16x rounded-16r bg-surface-default p-24x hidden flex-col md:flex">
          <h5 className="heading-b5 text-font-default w-full text-start">
            کارهای امروز
          </h5>
          <div
            className={cn(
              "gap-16x grid w-full",
              isCollapsed && "grid-cols-2 lg:grid-cols-4",
              "items-start lg:grid-cols-2 2xl:grid-cols-4",
            )}
          >
            {TASK_ITEMS.map((item) => (
              <TaskCard key={item.title} item={item} />
            ))}
          </div>
        </DashboardCard>
      </div>
    );
  }

  return (
    <div className="gap-24x p-24x col-span-2 flex flex-col md:p-0 lg:col-span-6">
      <h5 className="heading-b5 text-font-default md:hidden">کارهای امروز</h5>

      <DashboardCard
        className={cn(
          "gap-24x rounded-16r p-32x md:p-32x flex flex-col",
          "border-border-subtle bg-surface-defaultWhite border",
          "md:bg-surface-default md:items-stretch md:border-0",
        )}
      >
        <h5 className="heading-b5 text-font-default hidden w-full text-start md:block">
          کارهای امروز
        </h5>

        {content && (
          <>
            <div className="gap-24x hidden w-full items-center lg:flex">
              <InfoIcon />
              <div className="gap-8x flex min-w-0 flex-1 flex-col text-start">
                <h5 className="heading-b5 text-font-default">
                  {content.title}
                </h5>
                <p className="body-Mbase text-font-default">
                  {content.description}
                </p>
              </div>
              {renderActions()}
            </div>

            <div className="gap-24x flex w-full flex-col lg:hidden">
              <InfoIcon />
              <div className="gap-8x flex w-full flex-col text-start">
                <h5 className="heading-b5 text-font-default">
                  {content.title}
                </h5>
                <p className="body-Mbase text-font-default">
                  {content.description}
                </p>
              </div>
              {renderActions()}
            </div>
          </>
        )}
      </DashboardCard>

      <AddCustomerModal ref={customerRef} />
      <AddCustomerTutorialModal ref={customerTutorialRef} />
      <AddSaleChanceModal ref={saleChanceRef} />
      <AddSaleChanceTutorialModal ref={saleChanceTutorialRef} />
    </div>
  );
};

export default TodayWork;
