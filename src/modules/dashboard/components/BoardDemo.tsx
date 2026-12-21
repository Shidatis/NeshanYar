"use client";

import AddFollowUpModal, {
  toCreateSalesOpActionBody,
  type AddFollowUpForm,
} from "@/components/modals/AddFollowUpModal/AddFollowUpModal";
import { useUserStore } from "st/store/user";
import LostOpportunities from "@/modules/dashboard/customers/details/components/LostOpportunities";
import type {
  SalesOpColumn,
  SalesOpStage,
} from "@/modules/dashboard/opportunity/opportunity.types";
import { useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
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
import {
  useChangeSalesOpStage,
  useCreateSalesOpAction,
  useMarkLostSalesOp,
  useSalesOpportunities,
  type ChangeSalesOpStageBody,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import {
  toBoardColumns,
  toBoardItems,
} from "@/modules/dashboard/opportunity/salesOpBoard";
import { cn } from "st/utils/utils";
import { GetApi, SendApi } from "st/constants/api";
import Spinner from "st/components/Spinner";
import ChangeStatusModal from "./ChangeStatusModal";
import ProjectsCard from "./Projects";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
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
  lastFollowUpAt: string;
};

export type BoardDemoColumn = { id: string; title: string };

type BoardDemoProps = {
  showLostButton?: boolean;
  items?: OpportunityBoardItem[];
  columns?: BoardDemoColumn[];
  ref?: Ref<BoardDemoHandle>;
  /**
   * با هر رسیدن داده‌ی تازه از سرور عوض می‌شود (مثلاً `dataUpdatedAt`).
   * لازم است چون structural sharing در React Query مرجع `items` را برای
   * refetch بدون تغییر ثابت نگه می‌دارد.
   */
  syncKey?: number | string;
  /**
   * محدود کردن بورد و لیست از دست‌رفته‌ها به یک مشتری (query param `customerId`).
   * اگر `items` پاس داده نشود، بورد خودش فرصت‌های فعال همین مشتری را می‌گیرد.
   */
  customerId?: string;
};

type ColumnDef = BoardMoveColumnOption & {
  emptyTitle: string;
  emptyDescription: string;
  emptyIllustration: ReactNode;
};

/** کارتی که کاربر می‌خواهد مرحله‌اش را از طریق مودال تغییر دهد */
type MoveTarget = {
  itemId: Key;
  columnId: string;
  label: string;
} | null;

type BoardView = "board" | "lost";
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

const DEFAULT_COLUMN_DEFS: ColumnDef[] = [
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

const EMPTY_ITEMS: OpportunityBoardItem[] = [];
const EMPTY_SALES_OP_COLUMNS: SalesOpColumn[] = [];

/** برای stage ناشناخته از سرور */
const createFallbackColumnDef = (id: string, title: string): ColumnDef => ({
  id,
  title,
  index: 0,
  emptyTitle: "فرصتی در این مرحله نیست",
  emptyDescription: "فرصت‌های این مرحله اینجا نمایش داده می‌شوند.",
  emptyIllustration: <FunnelEmptyIllustration />,
});

/**
 * ستون‌های سرور را با متن/تصویر حالت خالیِ پیش‌فرض ترکیب می‌کند.
 * ترتیب و عنوان از سرور می‌آید؛ اگر سرور ستونی نفرستد، ستون‌های پیش‌فرض.
 */
const resolveColumns = (serverColumns?: BoardDemoColumn[]): ColumnDef[] => {
  if (!serverColumns?.length) return DEFAULT_COLUMN_DEFS;

  return serverColumns.map((column, i) => {
    const baseDef =
      DEFAULT_COLUMN_DEFS.find((def) => def.id === column.id) ??
      createFallbackColumnDef(column.id, column.title);
    return {
      ...baseDef,
      title: column.title || column.id,
      index: i + 1,
    };
  });
};

const formatOpportunityCount = (count: number) => `${count} فرصت`;

const buildLostConfirmTitle = (target: OpportunityBoardItem | null) =>
  target
    ? `شما در حال تبدیل فرصت فروش ( ${target.title} ) به یک فرصت از دست‌رفته هستید.`
    : undefined;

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

const BoardDemoView = ({
  showLostButton = false,
  items: serverItems,
  columns: serverColumns,
  ref,
  syncKey,
  customerId,
}: BoardDemoProps) => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  const queryClient = useQueryClient();
  const followUpRef = useModalRef();
  const [followUpOpportunityId, setFollowUpOpportunityId] = useState("");
  const { mutate: createFollowUp, isPending: isCreatingFollowUp } =
    useCreateSalesOpAction(followUpOpportunityId, {
      onSuccess: () => {
        followUpRef.current?.close();
        void queryClient.invalidateQueries({ queryKey: GetApi.salesOp.key });
      },
    });
  const { mutateAsync: changeStageAsync } = useChangeSalesOpStage();
  const { mutateAsync: markLostAsync, isPending: isMarkingLost } =
    useMarkLostSalesOp();

  const items = serverItems ?? EMPTY_ITEMS;
  const list = useListData<OpportunityBoardItem>({ initialItems: items });

  const [view, setView] = useState<BoardView>("board");
  const [moveTarget, setMoveTarget] = useState<MoveTarget>(null);
  const [lostTarget, setLostTarget] = useState<OpportunityBoardItem | null>(
    null,
  );
  const lostConfirmModalRef = useModalRef();

  // ─── همگام‌سازی بورد با سرور ───

  // افزایشش یعنی «حالت خوش‌بینانه را دور بریز و از props سرور بازسازی کن»
  // (مثلاً بعد از شکست PATCH).
  const [resyncToken, setResyncToken] = useState(0);
  const requestResync = () => setResyncToken((n) => n + 1);

  // تعداد PATCH های مرحله که در جریان‌اند. تا وقتی > 0 است، refetch پس‌زمینه
  // نباید جابه‌جایی‌های خوش‌بینانه‌ی دیگر را پاک کند؛ هر کدام بعد از اتمام
  // خودش refetch/resync را راه می‌اندازد.
  // ref برای گارد همگام‌سازی (بدون تریگر رندر)؛ state برای نمایش overlay.
  const pendingStageChangesRef = useRef(0);
  const [pendingStageCount, setPendingStageCount] = useState(0);
  // گارد همگام‌سازی هنگام mark-lost (optimistic remove)
  const isMarkingLostRef = useRef(false);

  const beginStagePending = () => {
    pendingStageChangesRef.current += 1;
    setPendingStageCount(pendingStageChangesRef.current);
  };
  const endStagePending = () => {
    pendingStageChangesRef.current -= 1;
    setPendingStageCount(pendingStageChangesRef.current);
  };

  const isBoardBusy = pendingStageCount > 0 || isMarkingLost;

  // `items` به‌تنهایی کافی نیست: refetch بدون تغییر همان مرجع را برمی‌گرداند،
  // برای همین syncKey و resyncToken هم در وابستگی‌ها هستند.
  useEffect(() => {
    if (pendingStageChangesRef.current > 0 || isMarkingLostRef.current) return;
    const currentIds = list.items.map((item) => item.id);
    if (currentIds.length) list.remove(...currentIds);
    if (items.length) list.append(...items);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- list is recreated every render
  }, [items, syncKey, resyncToken]);

  useImperativeHandle(ref, () => ({
    openLost: () => setView("lost"),
    closeLost: () => setView("board"),
  }));

  const resolvedColumns = useMemo(
    () => resolveColumns(serverColumns),
    [serverColumns],
  );

  const moveColumnOptions: BoardMoveColumnOption[] = resolvedColumns.map(
    (column) => ({
      id: column.id,
      title: column.title,
      index: column.index,
    }),
  );

  // ─── Actions ───

  const openOpportunityDetail = (opportunityId: Key) => {
    const link = AllTab.opportunityDetail.link;
    if (typeof link === "function") {
      router.push(link(String(opportunityId)));
    }
  };

  /** ذخیره‌ی مرحله‌ی جدید؛ جابه‌جایی کارت قبلاً به‌صورت خوش‌بینانه انجام شده */
  const persistStageChange = (itemId: Key, stage: string) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      requestResync();
      return;
    }
    const body: ChangeSalesOpStageBody = { stage: stage as SalesOpStage };

    beginStagePending();
    void changeStageAsync({
      body,
      url: SendApi.changeStageSalesOp(String(itemId)),
    })
      .then(endStagePending)
      .catch(() => {
        endStagePending();
        requestResync();
      });
  };

  const handleConfirmMove = (nextColumnId: string) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    if (!moveTarget) return;
    const { itemId, columnId: previousColumnId } = moveTarget;
    setMoveTarget(null);
    if (previousColumnId === nextColumnId) return;

    moveBoardItem(list, itemId, nextColumnId);
    persistStageChange(itemId, nextColumnId);
  };

  const openLostConfirm = (item: OpportunityBoardItem) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    setLostTarget(item);
    lostConfirmModalRef.current?.open();
  };

  const openFollowUp = (item: OpportunityBoardItem) => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    if (isCreatingFollowUp) return;
    setFollowUpOpportunityId(String(item.id));
    followUpRef.current?.open();
  };

  const handleFollowUpSubmit = (values: AddFollowUpForm) => {
    const userId = useUserStore.getState().user?.id;
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    if (!userId || isCreatingFollowUp) return;
    const body = toCreateSalesOpActionBody(values, userId);
    if (body) createFollowUp(body);
  };
  const handleConfirmLost = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    if (!lostTarget || isMarkingLost) return;
    const target = lostTarget;

    // حذف خوش‌بینانه؛ در صورت خطا کارت با resync از داده‌ی سرور برمی‌گردد
    list.remove(target.id);
    isMarkingLostRef.current = true;
    void markLostAsync({
      body: undefined,
      url: SendApi.markLostSalesOp(String(target.id)),
    })
      .then(() => {
        isMarkingLostRef.current = false;
        // لیست از دست‌رفته‌ها با invalidateQueries (salesOpLost) تازه می‌شود
        setLostTarget(null);
        lostConfirmModalRef.current?.close();
      })
      .catch(() => {
        isMarkingLostRef.current = false;
        requestResync();
      });
  };

  // ─── Render ───

  if (view === "lost") {
    return (
      <LostOpportunities
        customerId={customerId}
        onBack={() => setView("board")}
      />
    );
  }

  return (
    <div className="gap-16x relative flex w-full max-w-full min-w-0 flex-col">
      {showLostButton && (
        <Button
          color="secondary"
          className="lg:w-fit"
          onPress={() => setView("lost")}
          isDisabled={isBoardBusy}
        >
          مشاهده فرصت‌های از دست رفته
        </Button>
      )}
      <div
        className={`relative min-w-0${isBoardBusy ? " pointer-events-none" : ""}`}
        aria-busy={isBoardBusy || undefined}
      >
        <Board
          aria-label="بورد فرصت‌ها"
          className="gap-16x body-base w-full max-w-full min-w-0 flex-col items-stretch overflow-x-auto lg:min-h-[70vh] lg:flex-row"
        >
          {resolvedColumns.map((column, ix) => (
            <BoardColumn
              key={column.id}
              list={list}
              columnId={column.id}
              index={column.index}
              title={column.title}
              formatCount={formatOpportunityCount}
              getItemLabel={(item) => item.title}
              onColumnChange={persistStageChange}
              isDisabled={!canWriteCrm}
              onLockedDragAttempt={() => notifyPlanLock?.("crm")}
              className={cn(
                "border-border-subtle rounded-12r  p-16x w-full max-w-full min-w-0 border lg:w-auto lg:max-w-none lg:min-w-75 lg:flex-1 lg:border-0 lg:shadow-sm",
                ix % 2 === 0 ? "bg-surface-default" : "bg-surface-brandSubtle",
              )}
              headerClassName="pb-12x"
              listClassName="min-h-56 gap-12x drop-target:bg-surface-brandMuted lg:min-h-80 lg:rounded-8r  lg:p-8x"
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
                  lastFollowUpAt={item.lastFollowUpAt}
                  sellerName={item.sellerName}
                  status={item.status}
                  nextStep={item.nextStep}
                  onChangeStatus={() => {
                    if (!canWriteCrm) {
                      notifyPlanLock?.("crm");
                      return;
                    }
                    setMoveTarget({
                      itemId: item.id,
                      columnId: item.columnId,
                      label: item.title,
                    });
                  }}
                  onLostOpportunity={() => {
                    if (!canWriteCrm) {
                      notifyPlanLock?.("crm");
                      return;
                    }
                    openLostConfirm(item);
                  }}
                  onFollowUp={() => {
                    if (!canWriteCrm) {
                      notifyPlanLock?.("crm");
                      return;
                    }
                    openFollowUp(item);
                  }}
                  isFollowUpPending={
                    isCreatingFollowUp &&
                    followUpOpportunityId === String(item.id)
                  }
                  onManage={() => openOpportunityDetail(item.id)}
                />
              )}
            </BoardColumn>
          ))}
        </Board>
        {isBoardBusy && (
          <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="rounded-12r bg-surface-defaultWhite/65 pointer-events-none absolute inset-0 z-20 flex items-center justify-center backdrop-blur-[3px]"
          >
            <div className="gap-8x border-border-subtle bg-surface-defaultWhite/90 px-14x py-8x flex items-center rounded-full border shadow-sm">
              <Spinner
                size={20}
                className="[&_.spinner-line]:fill-primary-500!"
              />
              <p className="body-xs text-font-secondary">در حال ذخیره…</p>
            </div>
          </div>
        )}
      </div>

      <ChangeStatusModal
        isOpen={moveTarget != null}
        onOpenChange={(open) => {
          if (!open) setMoveTarget(null);
        }}
        columns={moveColumnOptions}
        currentColumnId={moveTarget?.columnId ?? ""}
        itemLabel={moveTarget?.label}
        onConfirm={handleConfirmMove}
      />
      <AddFollowUpModal
        ref={followUpRef}
        opportunityId={followUpOpportunityId}
        isPending={isCreatingFollowUp}
        onSubmit={handleFollowUpSubmit}
      />
      <ConfirmationModal
        ref={lostConfirmModalRef}
        modalClassName="w-[500px] max-w-[90vw]"
        title={buildLostConfirmTitle(lostTarget)}
        description="لطفا از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید"
        isSubmiting={isMarkingLost}
        handleSubmit={handleConfirmLost}
      />
    </div>
  );
};

/** بورد فرصت‌های فعالِ یک مشتری؛ داده را با فیلتر `customerId` از سرور می‌گیرد */
const CustomerBoardDemo = ({
  customerId,
  ...props
}: BoardDemoProps & { customerId: string }) => {
  const { list, isLoading, isFetching, dataUpdatedAt } = useSalesOpportunities(
    { customerId },
    { enabled: Boolean(customerId) },
  );

  const columns = list?.columns ?? EMPTY_SALES_OP_COLUMNS;
  const items = useMemo(() => toBoardItems(columns), [columns]);
  const boardColumns = useMemo(() => toBoardColumns(columns), [columns]);

  if (isLoading) {
    return (
      <p className="body-base text-font-neutral py-32x text-center">
        در حال دریافت فرصت‌های فروش...
      </p>
    );
  }

  return (
    <div
      className={cn(
        "max-w-full min-w-0 transition-opacity",
        isFetching && "opacity-70",
      )}
    >
      <BoardDemoView
        {...props}
        customerId={customerId}
        items={items}
        columns={boardColumns}
        syncKey={dataUpdatedAt}
      />
    </div>
  );
};

const BoardDemo = (props: BoardDemoProps) => {
  if (props.customerId && props.items === undefined) {
    return <CustomerBoardDemo {...props} customerId={props.customerId} />;
  }
  return <BoardDemoView {...props} />;
};

export default BoardDemo;
