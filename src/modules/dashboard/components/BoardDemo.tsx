"use client";

import LostOpportunities, {
  type LostOpportunityRow,
} from "@/modules/dashboard/customers/details/components/LostOpportunities";
import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { useRouter } from "next/navigation";
import type { Key } from "react-stately";
import {
  Board,
  BoardColumn,
  moveBoardItem,
  useListData,
  type BoardItemBase,
  type BoardMoveColumnOption,
} from "st/components/Board";
import Button from "st/components/Button";
import { ConfirmationModal } from "st/components/Modal";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { e2p } from "st/utils/parser";
import {
  useChangeSalesOpStage,
  useMarkLostSalesOp,
  type ChangeSalesOpStageBody,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import type { ChangeableSalesOpStage } from "@/modules/dashboard/opportunity/opportunity.types";
import { SendApi } from "st/constants/api";
import ChangeStatusModal from "./ChangeStatusModal";
import ProjectsCard from "./Projects";

export type BoardDemoHandle = {
  openLost: () => void;
  closeLost: () => void;
};

export type OpportunityBoardItem = BoardItemBase & {
  title: string;
  customer: string;
  phone: string;
  price: number;
  sellerName: string;
  status: string;
  nextStep: string;
};

type BoardDemoProps = {
  showLostButton?: boolean;
  items?: OpportunityBoardItem[];
  columns?: { id: string; title: string }[];
  ref?: Ref<BoardDemoHandle>;
};

type OpportunityItem = OpportunityBoardItem;

type ColumnDef = BoardMoveColumnOption & {
  emptyTitle: string;
  emptyDescription: string;
  emptyIllustration: ReactNode;
};

function FunnelEmptyIllustration() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" aria-hidden>
      <path
        d="M28 18h64l-18 28v22l-14 10V46L28 18Z"
        className="fill-primary-100 stroke-primary-500"
        strokeWidth="2"
      />
      <circle
        cx="78"
        cy="30"
        r="16"
        className="fill-surface-defaultWhite stroke-primary-500"
        strokeWidth="2"
      />
      <circle
        cx="78"
        cy="28"
        r="6"
        className="fill-primary-100 stroke-primary-500"
        strokeWidth="1.5"
      />
      <path
        d="M78 34v4M72 42h12"
        className="stroke-primary-500"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle
        cx="88"
        cy="40"
        r="7"
        className="fill-surface-defaultWhite stroke-primary-500"
        strokeWidth="2"
      />
      <path
        d="M93 45l5 5"
        className="stroke-primary-500"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DecisionEmptyIllustration() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" aria-hidden>
      <rect
        x="30"
        y="12"
        width="48"
        height="64"
        rx="6"
        className="fill-surface-defaultWhite stroke-primary-500"
        strokeWidth="2"
      />
      <path
        d="M40 28h20M40 40h20M40 52h12"
        className="stroke-primary-300"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M42 28l2 2 4-4M42 40l2 2 4-4"
        className="stroke-primary-500"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M70 48h22v28a6 6 0 0 1-6 6H76a6 6 0 0 1-6-6V48Z"
        className="fill-primary-100 stroke-primary-500"
        strokeWidth="2"
      />
      <path
        d="M74 48v-4a6 6 0 0 1 12 0v4"
        className="stroke-primary-500"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AwarenessEmptyIllustration() {
  return (
    <svg width="120" height="100" viewBox="0 0 120 100" fill="none" aria-hidden>
      <path
        d="M24 22h72v12H24V22Z"
        className="fill-primary-100 stroke-primary-500"
        strokeWidth="2"
      />
      <path
        d="M36 34 44 78h32l8-44"
        className="stroke-primary-500"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M52 50h16"
        className="stroke-primary-500"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const COLUMNS: ColumnDef[] = [
  {
    id: "awareness",
    title: "آگاهی",
    index: 1,
    emptyTitle: "اولین فرصت رو اینجا اضافه کن",
    emptyDescription:
      "فرصت‌هایی که تازه وارد قیف فروش شدن در این ستون قرار می‌گیرن.",
    emptyIllustration: <AwarenessEmptyIllustration />,
  },
  {
    id: "evaluation",
    title: "ارزیابی و جذب",
    index: 2,
    emptyTitle: "وقت جذبه! اولین متقاضی رو اضافه کن",
    emptyDescription:
      "متقاضیانی که برند شما رو شناختن حالا وارد این مرحله شدن تا ارزیابی و جذب بشن.",
    emptyIllustration: <FunnelEmptyIllustration />,
  },
  {
    id: "decision",
    title: "تصمیم و خرید",
    index: 3,
    emptyTitle: "هنوز معامله‌ای در مرحله تصمیم‌گیری نیست",
    emptyDescription:
      "مشتریانی که پیشنهاد قیمت گرفتن یا در حال تصمیم نهایی برای خرید هستن اینجا قرار می‌گیرن.",
    emptyIllustration: <DecisionEmptyIllustration />,
  },
];

const INITIAL_ITEMS: OpportunityItem[] = [
  {
    id: "opp-1",
    columnId: "awareness",
    title: "تابلوفلکسی مجتمع الماس",
    customer: "مجتمع تجاری الماس",
    phone: "09112345678",
    price: 0,
    sellerName: "علی رضایی",
    status: "تماس گرفته شده",
    nextStep: "تماس اولیه",
  },
];

const EMPTY_LOST_ITEMS: LostOpportunityRow[] = [];

const INITIAL_LOST_ITEMS: LostOpportunityRow[] = [
  {
    id: "lost-1",
    title: "تابلوفلکسی مجتمع الماس",
    customer: "مجتمع تجاری الماس",
    phone: "09112345678",
    price: 0,
    sellerName: "علی رضایی",
    lastStage: "آگاهی",
    createdAt: "2026-09-29T10:00:00.000Z",
  },
  {
    id: "lost-2",
    title: "تابلوسردر فروشگاه آریا",
    customer: "شرکت آریا",
    phone: "09112345678",
    price: 32_000_000,
    sellerName: "علی رضایی",
    lastStage: "آگاهی",
    createdAt: "2026-09-29T09:00:00.000Z",
  },
];

const genericColumnDef = (id: string, title: string): ColumnDef => ({
  id,
  title,
  index: 0,
  emptyTitle: "فرصتی در این مرحله نیست",
  emptyDescription: "فرصت‌های این مرحله اینجا نمایش داده می‌شوند.",
  emptyIllustration: <FunnelEmptyIllustration />,
});

const resolveColumns = (
  apiColumns?: { id: string; title: string }[],
): ColumnDef[] =>
  apiColumns?.length
    ? apiColumns.map((column, i) => ({
        ...(COLUMNS.find((def) => def.id === column.id) ??
          genericColumnDef(column.id, column.title)),
        title: column.title || column.id,
        index: i + 1,
      }))
    : COLUMNS;

function ColumnEmptyState({
  title,
  description,
  illustration,
}: {
  title: string;
  description: string;
  illustration: ReactNode;
}) {
  return (
    <div className="gap-16x px-16x py-32x flex h-full min-h-64 flex-col items-center justify-center text-center">
      {illustration}
      <div className="gap-8x flex max-w-80 flex-col">
        <h4 className="heading-b6 text-font-default">{title}</h4>
        <p className="body-base text-font-neutral">{description}</p>
      </div>
    </div>
  );
}

const CHANGEABLE_STAGES = new Set<string>([
  "awareness",
  "evaluation",
  "decision",
]);

function toChangeableStage(stage: string): ChangeableSalesOpStage | null {
  return CHANGEABLE_STAGES.has(stage)
    ? (stage as ChangeableSalesOpStage)
    : null;
}

type MoveTarget = {
  itemId: Key;
  columnId: string;
  label: string;
} | null;

const BoardDemo = ({
  showLostButton = false,
  items: apiItems,
  columns: apiColumns,
  ref,
}: BoardDemoProps) => {
  const router = useRouter();
  const isApiMode = apiItems !== undefined;
  const { mutate: changeStage } = useChangeSalesOpStage();
  const { mutateAsync: markLostAsync, isPending: isMarkingLost } =
    useMarkLostSalesOp();
  const items = apiItems ?? INITIAL_ITEMS;
  const list = useListData<OpportunityItem>({
    initialItems: items,
  });

  useEffect(() => {
    const currentIds = list.items.map((item) => item.id);
    if (currentIds.length) list.remove(...currentIds);
    if (items.length) list.append(...items);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- فقط با تغییر داده
  }, [items]);

  const [moveTarget, setMoveTarget] = useState<MoveTarget>(null);
  const [lostTarget, setLostTarget] = useState<OpportunityItem | null>(null);
  const [lostItems, setLostItems] = useState<LostOpportunityRow[]>(
    isApiMode ? EMPTY_LOST_ITEMS : INITIAL_LOST_ITEMS,
  );
  const [view, setView] = useState<"board" | "lost">("board");
  const lostOpportunityRef = useModalRef();

  const openOpportunityDetail = (opportunityId: Key) => {
    const link = AllTab.opportunityDetail.link;
    if (typeof link === "function") {
      router.push(link(String(opportunityId)));
    }
  };

  useImperativeHandle(ref, () => ({
    openLost: () => setView("lost"),
    closeLost: () => setView("board"),
  }));

  const resolvedColumns = useMemo(
    () => resolveColumns(apiColumns),
    [apiColumns],
  );

  const persistStageChange = (itemId: Key, stage: string) => {
    if (!isApiMode) return;
    const next = toChangeableStage(stage);
    if (!next) return;
    const body: ChangeSalesOpStageBody = { stage: next };
    changeStage(body, SendApi.changeStageSalesOp(String(itemId)));
  };

  const columnTitleById = (columnId: string) =>
    resolvedColumns.find((column) => column.id === columnId)?.title ?? "—";

  const sheetColumns: BoardMoveColumnOption[] = resolvedColumns.map(
    (column) => ({
      id: column.id,
      title: column.title,
      index: e2p(String(column.index)),
    }),
  );

  if (view === "lost") {
    return (
      <LostOpportunities items={lostItems} onBack={() => setView("board")} />
    );
  }

  return (
    <div className="gap-16x flex w-full max-w-full min-w-0 flex-col">
      {showLostButton && (
        <Button
          color="secondary"
          className="lg:w-fit"
          onPress={() => setView("lost")}
        >
          مشاهده فرصت‌های از دست رفته
        </Button>
      )}
      <Board
        aria-label="بورد فرصت‌ها"
        className="gap-16x body-base w-full max-w-full min-w-0 flex-col items-stretch overflow-x-auto lg:min-h-[70vh] lg:flex-row"
      >
        {resolvedColumns.map((column) => (
          <BoardColumn
            key={column.id}
            list={list}
            columnId={column.id}
            index={e2p(String(column.index))}
            title={column.title}
            formatCount={(count) => `${e2p(String(count))} فرصت`}
            getItemLabel={(item) => item.title}
            onColumnChange={(itemId, nextColumnId) => {
              persistStageChange(itemId, nextColumnId);
            }}
            className="border-border-subtle rounded-12r bg-surface-default p-16x w-full max-w-full min-w-0 border lg:w-auto lg:max-w-none lg:min-w-75 lg:flex-1 lg:border-0 lg:shadow-sm"
            headerClassName="pb-12x"
            listClassName="min-h-56 gap-12x drop-target:bg-surface-brandSubtle lg:min-h-80 lg:rounded-8r lg:bg-surface-default lg:p-8x"
            itemClassName="rounded-6r"
            renderEmptyState={() => (
              <ColumnEmptyState
                title={column.emptyTitle}
                description={column.emptyDescription}
                illustration={column.emptyIllustration}
              />
            )}
          >
            {(item) => (
              <ProjectsCard
                title={item.title}
                customer={item.customer}
                phone={item.phone}
                price={item.price}
                sellerName={item.sellerName}
                status={item.status}
                nextStep={item.nextStep}
                onChangeStatus={() =>
                  setMoveTarget({
                    itemId: item.id,
                    columnId: item.columnId,
                    label: item.title,
                  })
                }
                onLostOpportunity={() => {
                  setLostTarget(item);
                  lostOpportunityRef.current?.open();
                }}
                onManage={() => openOpportunityDetail(item.id)}
              />
            )}
          </BoardColumn>
        ))}
      </Board>

      <ChangeStatusModal
        isOpen={moveTarget != null}
        onOpenChange={(open) => {
          if (!open) setMoveTarget(null);
        }}
        columns={sheetColumns}
        currentColumnId={moveTarget?.columnId ?? ""}
        itemLabel={moveTarget?.label}
        onConfirm={(columnId) => {
          if (!moveTarget) return;
          const { itemId, columnId: previousColumnId } = moveTarget;
          if (previousColumnId === columnId) {
            setMoveTarget(null);
            return;
          }
          moveBoardItem(list, itemId, columnId);
          setMoveTarget(null);
          persistStageChange(itemId, columnId);
        }}
      />
      <ConfirmationModal
        ref={lostOpportunityRef}
        modalClassName="w-[500px] max-w-[90vw]"
        title={
          lostTarget
            ? `شما در حال تبدیل فرصت فروش ( ${lostTarget.title} ) به یک فرصت از دست‌رفته هستید.`
            : undefined
        }
        description="لطفا از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید"
        isSubmiting={isMarkingLost}
        handleSubmit={() => {
          if (!lostTarget || isMarkingLost) return;
          const target = lostTarget;
          const lostId = String(target.id);

          const applyLocalLost = () => {
            setLostItems((prev) => [
              {
                id: lostId,
                title: target.title,
                customer: target.customer,
                phone: target.phone,
                price: target.price,
                sellerName: target.sellerName,
                lastStage: columnTitleById(target.columnId),
                createdAt: new Date().toISOString(),
              },
              ...prev.filter((item) => item.id !== lostId),
            ]);
            list.remove(target.id);
            setLostTarget(null);
            lostOpportunityRef.current?.close();
          };

          if (!isApiMode) {
            applyLocalLost();
            return;
          }

          // Optimistic remove; list restored via invalidate/refetch on error
          list.remove(target.id);
          void markLostAsync({
            body: undefined,
            url: SendApi.markLostSalesOp(lostId),
          })
            .then(() => {
              setLostItems((prev) => [
                {
                  id: lostId,
                  title: target.title,
                  customer: target.customer,
                  phone: target.phone,
                  price: target.price,
                  sellerName: target.sellerName,
                  lastStage: columnTitleById(target.columnId),
                  createdAt: new Date().toISOString(),
                },
                ...prev.filter((item) => item.id !== lostId),
              ]);
              setLostTarget(null);
              lostOpportunityRef.current?.close();
            })
            .catch(() => {
              // BoardDemo syncs from API items after onError invalidate
            });
        }}
      />
    </div>
  );
};

export default BoardDemo;
