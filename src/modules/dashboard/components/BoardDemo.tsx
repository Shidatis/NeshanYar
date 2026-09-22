"use client";

import { useState } from "react";
import type { Key } from "react-stately";
import {
  Board,
  BoardColumn,
  BoardMoveSheet,
  moveBoardItem,
  useListData,
  type BoardItemBase,
  type BoardMoveColumnOption,
} from "st/components/Board";
import Button from "st/components/Button";
import { e2p } from "st/utils/parser";
import ProjectsCard from "./Projects";

type OpportunityItem = BoardItemBase & {
  title: string;
  customer: string;
  price: number;
  sellerName: string;
  nextStep: string;
};

type ColumnDef = BoardMoveColumnOption & {
  emptyTitle: string;
  emptyDescription: string;
};

const COLUMNS: ColumnDef[] = [
  {
    id: "awareness",
    title: "آگاهی",
    index: 1,
    emptyTitle: "اولین فرصت رو اینجا اضافه کن",
    emptyDescription:
      "فرصت‌هایی که تازه وارد قیف فروش شدن در این ستون قرار می‌گیرن.",
  },
  {
    id: "evaluation",
    title: "ارزیابی و جذب",
    index: 2,
    emptyTitle: "وقت جذبه! اولین متقاضی رو اضافه کن",
    emptyDescription:
      "متقاضیانی که برند شما رو شناختن حالا وارد این مرحله شدن تا ارزیابی و جذب بشن.",
  },
  {
    id: "decision",
    title: "تصمیم و خرید",
    index: 3,
    emptyTitle: "هنوز معامله‌ای در مرحله تصمیم‌گیری نیست",
    emptyDescription:
      "مشتریانی که پیشنهاد قیمت گرفتن یا در حال تصمیم نهایی برای خرید هستن اینجا قرار می‌گیرن.",
  },
];

const INITIAL_ITEMS: OpportunityItem[] = [
  {
    id: "opp-1",
    columnId: "awareness",
    title: "تابلو فلکسی مجتمع الماس",
    customer: "مجتمع تجاری الماس",
    price: 0,
    sellerName: "علی رضایی",
    nextStep: "تماس اولیه",
  },
  {
    id: "opp-2",
    columnId: "awareness",
    title: "استند ورودی برج آفتاب",
    customer: "برج آفتاب",
    price: 12_000_000,
    sellerName: "سارا محمدی",
    nextStep: "ارسال کاتالوگ",
  },
  {
    id: "opp-3",
    columnId: "evaluation",
    title: "بیلبورد بزرگراه همت",
    customer: "شرکت آرمان",
    price: 45_000_000,
    sellerName: "رضا کریمی",
    nextStep: "جلسه حضوری",
  },
];

function ColumnEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="gap-12x px-16x py-24x flex h-full min-h-64 flex-col items-center justify-center text-center">
      <div
        aria-hidden
        className="bg-surface-brandSubtle text-font-brand flex size-20 items-center justify-center rounded-full"
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M4 4h16v4H4zM7 8l2 12h6l2-12M10 12h4" />
        </svg>
      </div>
      <div className="gap-8x flex flex-col">
        <h4 className="heading-b6 text-font-default">{title}</h4>
        <p className="body-base text-font-neutral">{description}</p>
      </div>
    </div>
  );
}

type MoveTarget = {
  itemId: Key;
  columnId: string;
  label: string;
} | null;

export default function BoardDemo() {
  const list = useListData<OpportunityItem>({
    initialItems: INITIAL_ITEMS,
  });
  // const dndEnabled = useBoardDnDEnabled();
  const [moveTarget, setMoveTarget] = useState<MoveTarget>(null);

  const sheetColumns: BoardMoveColumnOption[] = COLUMNS.map((column) => ({
    id: column.id,
    title: column.title,
    index: e2p(String(column.index)),
  }));

  return (
    <div className="gap-24x bg-surface-default p-16x md:p-24x flex min-h-screen flex-col">
      <div className="gap-8x flex flex-col">
        <h1 className="heading-b4 text-font-default">نمونه بورد فرصت‌ها</h1>
        <p className="body-base text-font-neutral">
          در دسکتاپ کارت را بکشید؛ در موبایل از دکمه «انتقال به مرحله دیگر»
          استفاده کنید.
        </p>
      </div>

      <Board
        aria-label="بورد فرصت‌ها"
        className="gap-16x body-base min-h-[70vh] snap-x snap-mandatory flex-col items-stretch md:snap-none md:flex-row"
      >
        {COLUMNS.map((column) => (
          <BoardColumn
            key={column.id}
            list={list}
            columnId={column.id}
            index={String(column.index)}
            title={column.title}
            formatCount={(count) => `${String(count)} فرصت`}
            getItemLabel={(item) => item.title}
            // isDisabled={canShow}
            className="rounded-12r bg-surface-defaultWhite p-12x w-[min(100%,20rem)] shrink-0 snap-center shadow-sm md:w-auto md:min-w-72 md:flex-1 md:snap-none"
            headerClassName="pb-8x"
            listClassName="min-h-80 gap-12x rounded-8r bg-surface-default p-8x drop-target:bg-surface-brandSubtle"
            itemClassName="rounded-6r"
            renderEmptyState={() => (
              <ColumnEmptyState
                title={column.emptyTitle}
                description={column.emptyDescription}
              />
            )}
          >
            {(item) => (
              <div className="gap-8x flex flex-col">
                <ProjectsCard
                  title={item.title}
                  customer={item.customer}
                  price={item.price}
                  sellerName={item.sellerName}
                  nextStep={item.nextStep}
                  onActionClick={() => undefined}
                />
                {/* Always visible — do not gate on media query (hydration flicker). */}
                <div
                  // Prevent GridList drag from capturing the press on desktop.
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <Button
                    size="md"
                    variant="outlined"
                    color="primary"
                    className="w-full"
                    onPress={() =>
                      setMoveTarget({
                        itemId: item.id,
                        columnId: item.columnId,
                        label: item.title,
                      })
                    }
                  >
                    انتقال به مرحله دیگر
                  </Button>
                </div>
              </div>
            )}
          </BoardColumn>
        ))}
      </Board>

      <BoardMoveSheet
        isOpen={moveTarget != null}
        onOpenChange={(open) => {
          if (!open) setMoveTarget(null);
        }}
        columns={sheetColumns}
        currentColumnId={moveTarget?.columnId ?? ""}
        itemLabel={moveTarget?.label}
        onSelect={(columnId) => {
          if (!moveTarget) return;
          moveBoardItem(list, moveTarget.itemId, columnId);
          setMoveTarget(null);
        }}
      />
    </div>
  );
}
