import DashboardCard from "@/components/DashboardCard";
import React from "react";
import { IconAltArrowLeft, IconFrown } from "icons";
import Badge, { type IBadgeColor } from "st/components/Badge";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

type IActiveProjectsState = "empty" | "hasData";

type IDeadlineTone = "accent" | "neutral" | "error" | "brand";

interface IProjectItem {
  title: string;
  client: string;
  stage: string;
  stageColor: IBadgeColor;
  deadline: string;
  deadlineTone: IDeadlineTone;
  progress: number;
  nextAction: string;
}

const PROJECT_ITEMS: IProjectItem[] = [
  {
    title: "تابلو سردر فروشگاه آریا",
    client: "آریا تجارت",
    stage: "تصمیم و خرید",
    stageColor: "info",
    deadline: "امروز",
    deadlineTone: "accent",
    progress: 50,
    nextAction: "ارسال نسخه نهایی پیش‌فاکتور",
  },
  {
    title: "حروف برجسته کافه روما",
    client: "کافه روما",
    stage: "تصمیم و خرید",
    stageColor: "info",
    deadline: "فردا",
    deadlineTone: "neutral",
    progress: 50,
    nextAction: "هماهنگی نصب",
  },
  {
    title: "تابلو چلنیوم سپهر",
    client: "سپهر سازه",
    stage: "تصمیم و خرید",
    stageColor: "info",
    deadline: "۲ روز تأخیر",
    deadlineTone: "error",
    progress: 50,
    nextAction: "پیگیری تولید",
  },
];

const DEADLINE_CLASS: Record<IDeadlineTone, string> = {
  accent: "text-font-accent",
  neutral: "text-font-neutral",
  error: "text-font-error",
  brand: "text-font-brand",
};

interface IActiveProjectsProps {
  state?: IActiveProjectsState;
}

const EmptyIcon = () => (
  <div className="rounded-12r border-border-brand bg-surface-brandSubtle p-8x flex size-[50px] shrink-0 items-center justify-center border border-dashed">
    <IconFrown className="text-font-brand" color="" width={32} height={32} />
  </div>
);

const ViewAllLink = ({ className }: { className?: string }) => (
  <button
    type="button"
    className={cn(
      "gap-8x body-Mbase text-font-brand flex shrink-0 items-center",
      className,
    )}
  >
    مشاهده همه پروژه‌ها
    <IconAltArrowLeft color="" width={24} height={24} />
  </button>
);

const ProjectProgress = ({
  deadline,
  deadlineTone,
  progress,
  trackClassName,
}: {
  deadline: string;
  deadlineTone: IDeadlineTone;
  progress: number;
  trackClassName: string;
}) => (
  <>
    {/* Mobile: stacked */}
    <div className="gap-4x flex w-full flex-col md:hidden">
      <div className="caption-md flex w-full items-center justify-between">
        <p className={cn("font-medium", DEADLINE_CLASS[deadlineTone])}>
          {deadline}
        </p>
        <p className="text-font-neutral">مرحله ۳ از ۶</p>
      </div>
      <div
        className={cn(
          "h-4 w-full overflow-hidden rounded-full",
          trackClassName,
        )}
      >
        <div
          className="bg-primary-500 h-full rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>

    {/* Tablet/Desktop: inline */}
    <div className="gap-8x hidden w-full items-center md:flex">
      <p className="caption-md text-font-neutral shrink-0 whitespace-nowrap">
        مرحله ۳ از ۶
      </p>
      <div
        className={cn(
          "flex h-4 min-w-0 flex-1 items-center overflow-hidden rounded-full",
          trackClassName,
        )}
      >
        <div
          className="bg-primary-500 h-full rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p
        className={cn(
          "caption-md shrink-0 font-medium whitespace-nowrap",
          DEADLINE_CLASS[deadlineTone],
        )}
      >
        {deadline}
      </p>
    </div>
  </>
);

const ProjectRow = ({ item }: { item: IProjectItem }) => (
  <div className="gap-16x flex w-full flex-col">
    {/* Mobile: title then badges */}
    <div className="gap-8x flex w-full flex-col md:hidden">
      <p className="heading-5 text-font-default text-start">{item.title}</p>
      <div className="gap-16x flex w-full items-start justify-start">
        <Badge variant="filled" color="primary" size="md">
          {item.client}
        </Badge>
        <Badge variant="filled" color={item.stageColor} size="md">
          {item.stage}
        </Badge>
      </div>
    </div>

    {/* Desktop: title + badges in one row */}
    <div className="gap-16x hidden w-full items-center md:flex">
      <p className="heading-5 text-font-default min-w-0 flex-1 text-start">
        {item.title}
      </p>
      <Badge variant="filled" color="primary" size="sm">
        {item.client}
      </Badge>
      <Badge variant="filled" color={item.stageColor} size="sm">
        {item.stage}
      </Badge>
    </div>

    <div className="gap-8x flex w-full flex-col">
      <ProjectProgress
        deadline={item.deadline}
        deadlineTone={item.deadlineTone}
        progress={item.progress}
        trackClassName="bg-surface-default md:bg-surface-defaultWhite"
      />
      <p className="body-base text-font-neutral text-start">
        اقدام بعدی: <span className="text-font-default">{item.nextAction}</span>
      </p>
    </div>
  </div>
);

const ActiveProjects = ({ state = "empty" }: IActiveProjectsProps) => {
  const isHasData = state === "hasData";

  return (
    <div
      className={cn(
        "gap-24x p-24x col-span-2 flex flex-col",
        "bg-surface-default",
        "md:bg-transparent md:p-0",
        "lg:order-4 lg:col-span-3 lg:h-full",
      )}
    >
      {/* Mobile: title + link outside */}
      <div className="gap-16x flex w-full items-center justify-between md:hidden">
        <h5 className="heading-b5 text-font-default text-start">
          پروژه‌های فعال
        </h5>
        <ViewAllLink />
      </div>

      <DashboardCard
        className={cn(
          "rounded-16r flex flex-col",
          isHasData
            ? "gap-24x px-24x py-16x md:gap-16x md:p-24x"
            : "gap-24x p-32x md:p-32x items-end",
          "bg-surface-defaultWhite",
          "md:bg-surface-default md:items-stretch",
          "lg:h-full",
        )}
      >
        {/* Tablet/Desktop: title + link inside */}
        <div className="hidden w-full items-center justify-between md:flex">
          <h5 className="heading-b5 text-font-default text-start">
            پروژه‌های فعال
          </h5>
          {isHasData && <ViewAllLink />}
        </div>

        {isHasData ? (
          <div className="gap-12x flex w-full flex-col">
            {PROJECT_ITEMS.map((item, index) => (
              <div key={item.title} className="flex w-full flex-col">
                <ProjectRow item={item} />
                {index < PROJECT_ITEMS.length - 1 && (
                  <div className="border-border-subtle mt-12x w-full border-t" />
                )}
              </div>
            ))}
          </div>
        ) : (
          <>
            <EmptyIcon />
            <div className="gap-8x flex w-full flex-col text-start lg:flex-1">
              <h5 className="heading-b5 text-font-default">
                هنوز پروژه‌ای ثبت نشده
              </h5>
              <p className="body-Mbase text-font-default">
                بعد از ایجاد اولین پروژه، وضعیت و مرحله پیشرفت آن را از اینجا
                دنبال کنید.
              </p>
            </div>
            <Button className="px-16x w-fit" isDisabled>
              ایجاد اولین پروژه
            </Button>
          </>
        )}
      </DashboardCard>
    </div>
  );
};

export default ActiveProjects;
