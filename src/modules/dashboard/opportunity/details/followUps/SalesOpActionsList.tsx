"use client";

import AddFollowUpModal, {
  toCreateSalesOpActionBody,
  type AddFollowUpForm,
} from "@/components/modals/AddFollowUpModal/AddFollowUpModal";
import {
  FOLLOW_UP_TYPES,
  getFollowUpType,
  type FollowUpTypeId,
} from "@/components/modals/AddFollowUpModal/followUp.constants";
import TableMenuAction from "@/components/TableMenuAction";
import {
  unwrapSalesOpActions,
  type SalesOpAction,
  type SalesOpActionsResponse,
} from "@/modules/dashboard/opportunity/opportunity.types";
import {
  useCreateSalesOpAction,
  useDeleteSalesOpAction,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconAdd } from "icons";
import { useRouter } from "next/navigation";
import { type ReactNode, useRef, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import {
  Column,
  MobileCardConfig,
  SearchBar,
  SortToggle,
  TableResponsive,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import Tag from "st/components/Tag";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const ALL_TYPES = "all";

const TYPE_FILTER_ITEMS: ComboOption[] = [
  { id: ALL_TYPES, label: "نوع پیگیری: همه موارد" },
  ...FOLLOW_UP_TYPES.map(({ id, label }) => ({ id, label })),
];

const TYPE_CHIPS: { id: string; label: string }[] = [
  { id: ALL_TYPES, label: "همه" },
  ...FOLLOW_UP_TYPES.map(({ id, label }) => ({ id: String(id), label })),
];

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

const PAGE_SIZE = 10;
/** `sortDir: "desc"` is the default, so only search/type/oldest count as filters. */
const DEFAULT_FILTERS = { sortDir: "desc" };
const SEARCH_PLACEHOLDER = "جستجو براساس موضوع اقدام...";
const EMPTY_LABEL = "\u2014";

const TypeBadge = ({
  type,
  fullWidth,
}: {
  type: FollowUpTypeId;
  fullWidth?: boolean;
}) => {
  const option = getFollowUpType(type);
  if (!option) return null;
  return (
    <Badge
      color={option.color}
      variant={fullWidth ? "outlined" : "filled"}
      size={fullWidth ? "md" : "sm"}
      className={fullWidth ? "w-full" : undefined}
    >
      {option.label}
    </Badge>
  );
};

const getRelatedLabel = (action: SalesOpAction, designs?: ComboOption[]) =>
  action.relatedTitle ||
  designs?.find((d) => String(d.id) === action.relatedId)?.label ||
  EMPTY_LABEL;

const getResponsibleLabel = (action: SalesOpAction) =>
  action.responsibleName || EMPTY_LABEL;

const ActionsToolbar = ({
  onAdd,
  canWriteCrm,
}: {
  onAdd?: () => void;
  canWriteCrm?: boolean;
}) => {
  const { filters, setFilters } = useListContainer();
  const typeId = typeof filters.type === "string" ? filters.type : ALL_TYPES;
  const sort: SortOption = filters.sortDir === "asc" ? "oldest" : "newest";

  const changeType = (value: string) =>
    setFilters({ type: value === ALL_TYPES ? undefined : value }, "add");

  const searchBar = (
    <SearchBar
      search={typeof filters.search === "string" ? filters.search : undefined}
      onSearchChange={(search) => setFilters({ search }, "add")}
      placeholder={SEARCH_PLACEHOLDER}
      className={onAdd ? "sm:min-w-[230px]" : "lg:max-w-[300px]"}
      clear
    />
  );

  const sortToggle = (
    <SortToggle
      sort={sort}
      onChange={(next) =>
        setFilters({ sortDir: next === "oldest" ? "asc" : "desc" }, "add")
      }
      SortItems={["newest", "oldest"]}
      SortLabels={SORT_LABELS}
      className="w-full justify-center sm:w-auto"
    />
  );

  if (!onAdd) {
    return (
      <div className="gap-16x flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="gap-8x sm:gap-16x flex flex-col sm:flex-row sm:items-center">
          {searchBar}
          {sortToggle}
        </div>
        <div className="gap-8x flex flex-wrap">
          {TYPE_CHIPS.map((chip) => (
            <Tag
              key={chip.id}
              selected={typeId === chip.id}
              onChange={() => changeType(chip.id)}
              className="justify-center"
            >
              {chip.label}
            </Tag>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="gap-16x flex flex-col lg:flex-row lg:items-center lg:justify-between">
      <Button
        iconLeft={<IconAdd className="shrink-0" />}
        onPress={onAdd}
        className="w-full lg:w-auto"
        planLocked={!canWriteCrm} planFeature="crm"
      >
        ثبت اقدام جدید
      </Button>

      <div className="gap-8x sm:gap-16x flex flex-col-reverse sm:flex-row sm:items-center">
        {searchBar}
        {sortToggle}
        <FilterDropDown
          title="نوع پیگیری: همه موارد"
          items={TYPE_FILTER_ITEMS}
          value={typeId === ALL_TYPES ? null : typeId}
          onChange={(option) =>
            changeType(option?.id != null ? String(option.id) : ALL_TYPES)
          }
          className="w-full sm:w-auto sm:min-w-[200px]"
        />
      </div>
    </div>
  );
};

/** Shows `emptyCard` instead of the list when nothing exists yet (no search/type filter). */
const ActionsListContent = ({
  onAdd,
  emptyCard,
  canWriteCrm,
  children,
}: {
  onAdd?: () => void;
  emptyCard?: ReactNode;
  canWriteCrm?: boolean;
  children: ReactNode;
}) => {
  const { data, isLoading, isError, filters } = useListContainer();
  const hasSearchOrType =
    Boolean(String(filters.search ?? "").trim()) || Boolean(filters.type);
  const isEmpty =
    !isLoading &&
    !isError &&
    !hasSearchOrType &&
    unwrapSalesOpActions(data as SalesOpActionsResponse).length === 0;

  if (emptyCard && isEmpty) return emptyCard;

  return (
    <>
      <ActionsToolbar onAdd={onAdd} canWriteCrm={canWriteCrm} />
      {children}
    </>
  );
};

type Props =
  | { opportunityId: string; customerId?: never; designs?: ComboOption[] }
  | { customerId: string; opportunityId?: never; designs?: never };

const SalesOpActionsList = ({ opportunityId, customerId, designs }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const isCustomerMode = Boolean(customerId);
  const listSource = opportunityId
    ? GetApi.salesOpActions
    : GetApi.customerActions;
  const listSourceId = opportunityId ?? customerId ?? "";

  const router = useRouter();
  const formRef = useModalRef();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [pendingDelete, setPendingDelete] = useState<SalesOpAction | null>(
    null,
  );

  const getOpportunityId = (row: SalesOpAction) =>
    opportunityId ?? row.salesOpportunityId ?? "";

  const { mutate: createAction, isPending: isCreating } =
    useCreateSalesOpAction(opportunityId, {
      onSuccess: () => formRef.current?.close(),
    });

  const { mutate: deleteAction, isPending: isDeleting } =
    useDeleteSalesOpAction(
      pendingDelete ? getOpportunityId(pendingDelete) : undefined,
      {
        onSuccess: () => {
          setPendingDelete(null);
          deleteRef.current?.close();
        },
      },
    );

  const openForm = () => formRef.current?.open();

  const openView = (row: SalesOpAction) =>
    router.push(
      AllTab.opportunityActionDetail.link(getOpportunityId(row), row.id),
    );

  const askDelete = (row: SalesOpAction) => {
    setPendingDelete(row);
    deleteRef.current?.open();
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteAction(
      undefined,
      SendApi.salesOpAction(getOpportunityId(pendingDelete), pendingDelete.id),
    );
  };

  const handleSubmit = (values: AddFollowUpForm) => {
    const body = toCreateSalesOpActionBody(
      values,
      useUserStore.getState().user?.id,
    );
    if (body) createAction(body);
  };

  const columns: Column<SalesOpAction>[] = [
    {
      field: "title",
      title: "موضوع اقدام",
      hasFullSize: true,
    },
    {
      field: "relatedTitle",
      title: "مرتبط با",
      render: ({ rowData }) => (
        <span className="text-font-brand">
          {getRelatedLabel(rowData, designs)}
        </span>
      ),
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => <TypeBadge type={rowData.type} />,
    },
    {
      field: "responsibleName",
      title: "مسئول",
      render: ({ rowData }) => (
        <span className="text-font-brand">{getResponsibleLabel(rowData)}</span>
      ),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت اقدام",
      width: 140,
      hasDateFormatter: true,
    },
    {
      field: "dueAt",
      title: "تاریخ پیگیری بعدی",
      width: 140,
      hasDateFormatter: true,
    },
    {
      field: "ac",
      title: "عملیات",
      width: 100,
      render: ({ rowData }) => (
        <TableMenuAction
          ariaLabel="opportunity-action-menu"
          items={[
            {
              id: "view",
              label: "مشاهده جزئیات",
              onAction: () => openView(rowData),
            },
            {
              id: "delete",
              label: "حذف پیگیری",
              tone: "danger",
              planLocked: !canWriteCrm, planFeature: "crm",
              onAction: () => askDelete(rowData),
            },
          ]}
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<SalesOpAction> = {
    badge: (row) => <TypeBadge type={row.type} fullWidth />,
    title: {
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.title}</span>
      ),
    },
    subtitle: {
      label: "مرتبط با",
      field: "relatedTitle",
      render: ({ rowData }) => getRelatedLabel(rowData, designs),
    },
    expanded: [
      {
        label: "مسئول",
        field: "responsibleName",
        render: ({ rowData }) => getResponsibleLabel(rowData),
      },
      {
        label: "تاریخ ثبت اقدام",
        field: "createdAt",
        hasDateFormatter: true,
      },
      {
        label: "تاریخ پیگیری بعدی",
        field: "dueAt",
        hasDateFormatter: true,
      },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x grid grid-cols-2">
        <Button
          variant="outlined"
          color="error"
          onPress={() => askDelete(rowData)}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          حذف
        </Button>
        <Button onPress={() => openView(rowData)}>مشاهده</Button>
      </div>
    ),
  };

  const emptyCard = (
    <div className="flex justify-center">
      <div className="bg-surface-default rounded-16r p-24x gap-24x flex flex-col items-center text-center">
        <div className="gap-8x flex flex-col items-center">
          <h6 className="heading-b6 text-font-default">
            هنوز اقدامی برای این مشتری ثبت نشده است
          </h6>
          <p className="body-base text-font-neutral">
            اقدامات و پیگیری‌های مربوط به این مشتری را ثبت کنید تا سوابق
            ارتباطات، کارهای انجام‌شده و پیگیری‌های بعدی را یکجا مدیریت کنید.
          </p>
        </div>
        <Button
          iconLeft={<IconAdd className="shrink-0" />}
          onPress={openForm}
          planLocked={!canWriteCrm} planFeature="crm"
        >
          افزودن اقدام جدید
        </Button>
      </div>
    </div>
  );

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      <ListContainer
        url={listSource.url(listSourceId)}
        queryKey={listSource.key(listSourceId)}
        defaultPageSize={PAGE_SIZE}
        defaultFilters={DEFAULT_FILTERS}
      >
        <ActionsListContent
          onAdd={opportunityId ? openForm : undefined}
          emptyCard={opportunityId ? emptyCard : undefined}
          canWriteCrm={canWriteCrm}
        >
          <h6 className="heading-b6 text-font-default sm:hidden">
            لیست اقدامات
          </h6>

          <TableResponsive
            onRowClick={openView}
            title="اقدامات"
            columns={columns}
            rowKey="id"
            mobile={mobile}
            variant="primary"
            filteredEmptyTitle="اقدامی با این مشخصات پیدا نشد"
            filteredEmptyDescription="عبارت جستجو یا فیلتر نوع پیگیری را تغییر دهید."
            emptyState={{
              title: "هنوز اقدامی ثبت نشده",
              subtitle: isCustomerMode
                ? "اقدام‌های ثبت‌شده در فرصت‌های فروش این مشتری اینجا دیده می‌شوند."
                : "با ثبت اقدام جدید، پیگیری‌های این فرصت فروش اینجا دیده می‌شوند.",
            }}
            className="min-w-0"
          />
        </ActionsListContent>
      </ListContainer>

      {opportunityId && (
        <AddFollowUpModal
          ref={formRef}
          opportunityId={opportunityId}
          isPending={isCreating}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmationModal
        ref={deleteRef}
        title={`شما در حال حذف اقدام ( ${pendingDelete?.title ?? ""} ) هستید.`}
        description="در صورت تایید، این اقدام به طور کامل حذف شده و قابل بازگشت نیست."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={confirmDelete}
      />
    </div>
  );
};

export default SalesOpActionsList;
