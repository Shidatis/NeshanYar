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
import type { SalesOpAction } from "@/modules/dashboard/opportunity/opportunity.types";
import {
  useCreateSalesOpAction,
  useDeleteSalesOpAction,
  useSalesOpActions,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconAdd } from "icons";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import Badge from "st/components/Badge";
import Button from "st/components/Button";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import FilterDropDown from "st/components/Form/Combobox/components/FilterDropDown";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import {
  Column,
  MobileCardConfig,
  SearchBar,
  SortToggle,
  TableResponsiveOffline,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserStore } from "st/store/user";
import { toJalali } from "st/utils/utils";

const ALL_TYPES = "all";

const TYPE_FILTER_ITEMS: ComboOption[] = [
  { id: ALL_TYPES, label: "نوع پیگیری: همه موارد" },
  ...FOLLOW_UP_TYPES.map(({ id, label }) => ({ id, label })),
];

const SORT_LABELS: Partial<Record<SortOption, string>> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
};

type ActionRow = SalesOpAction & {
  relatedLabel: string;
  responsibleLabel: string;
};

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

type Props = {
  opportunityId: string;
  designs?: ComboOption[];
};

const OpportunityFollowUps = ({ opportunityId, designs = [] }: Props) => {
  const router = useRouter();
  const formRef = useModalRef();
  const deleteRef = useRef<ConfirmationModalRef>(null);
  const [pendingDelete, setPendingDelete] = useState<ActionRow | null>(null);

  const [search, setSearch] = useState<string>();
  const [typeFilter, setTypeFilter] = useState<ComboOption | null>(null);
  const [sort, setSort] = useState<SortOption>("newest");

  const typeId = typeFilter?.id != null ? String(typeFilter.id) : ALL_TYPES;
  const hasFilter = Boolean(search?.trim()) || typeId !== ALL_TYPES;

  const { actions, isLoading, isError, isFetching, refetch } =
    useSalesOpActions(opportunityId, {
      type: typeId === ALL_TYPES ? undefined : (typeId as FollowUpTypeId),
      search,
    });

  const { mutate: createAction, isPending: isCreating } =
    useCreateSalesOpAction(opportunityId, {
      onSuccess: () => formRef.current?.close(),
    });

  const { mutate: deleteAction, isPending: isDeleting } =
    useDeleteSalesOpAction(opportunityId, {
      onSuccess: () => {
        setPendingDelete(null);
        deleteRef.current?.close();
      },
    });

  const askDelete = (row: ActionRow) => {
    setPendingDelete(row);
    deleteRef.current?.open();
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteAction(
      undefined,
      SendApi.salesOpAction(opportunityId, pendingDelete.id),
    );
  };

  const rows = useMemo<ActionRow[]>(() => {
    const direction = sort === "oldest" ? 1 : -1;
    return actions
      .map((action) => ({
        ...action,
        relatedLabel:
          action.relatedTitle ||
          designs.find((d) => String(d.id) === action.relatedId)?.label ||
          "—",
        responsibleLabel: action.responsibleName || "—",
      }))
      .sort((a, b) => direction * a.dueAt.localeCompare(b.dueAt));
  }, [actions, designs, sort]);

  const openAdd = () => formRef.current?.open();

  const openView = (row: ActionRow) =>
    router.push(AllTab.opportunityActionDetail.link(opportunityId, row.id));

  const handleSubmit = (values: AddFollowUpForm) => {
    const responsibleUserId = useUserStore.getState().user?.id;
    const body =
      responsibleUserId && toCreateSalesOpActionBody(values, responsibleUserId);
    if (body) createAction(body);
  };

  const columns: Column<ActionRow>[] = [
    {
      field: "title",
      title: "موضوع اقدام",
      hasFullSize: true,
    },
    {
      field: "relatedLabel",
      title: "مرتبط با",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "type",
      title: "نوع",
      render: ({ rowData }) => <TypeBadge type={rowData.type} />,
    },
    {
      field: "responsibleLabel",
      title: "مسئول",
      render: ({ value }) => (
        <span className="text-font-brand">{String(value ?? "")}</span>
      ),
    },
    {
      field: "dueAt",
      title: "تاریخ",
      width: 120,
      render: ({ rowData }) => (
        <span className="text-font-brand">{toJalali(rowData.dueAt)}</span>
      ),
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
              onAction: () => askDelete(rowData),
            },
          ]}
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<ActionRow> = {
    badge: (row) => <TypeBadge type={row.type} fullWidth />,
    title: {
      render: ({ rowData }) => (
        <span className="text-font-brand">{rowData.title}</span>
      ),
    },
    subtitle: { label: "مرتبط با", field: "relatedLabel" },
    expanded: [
      { label: "مسئول", field: "responsibleLabel" },
      { label: "تاریخ", field: "dueAt", hasDateFormatter: true },
    ],
    footer: ({ rowData }) => (
      <div className="gap-8x grid grid-cols-2">
        <Button
          variant="outlined"
          color="error"
          onPress={() => askDelete(rowData)}
        >
          حذف
        </Button>
        <Button onPress={() => openView(rowData)}>مشاهده</Button>
      </div>
    ),
  };

  return (
    <div className="gap-16x flex min-w-0 flex-col">
      <div className="gap-16x flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <Button
          iconLeft={<IconAdd className="shrink-0" />}
          onPress={openAdd}
          className="w-full lg:w-auto"
        >
          ثبت اقدام جدید
        </Button>

        <div className="gap-8x sm:gap-16x flex flex-col-reverse sm:flex-row sm:items-center">
          <SearchBar
            search={search}
            onSearchChange={setSearch}
            placeholder="جستجو براساس موضوع اقدام..."
            className="sm:min-w-[230px]"
            clear
          />
          <SortToggle
            sort={sort}
            onChange={setSort}
            SortItems={["newest", "oldest"]}
            SortLabels={SORT_LABELS}
            className="w-full justify-center sm:w-auto"
          />
          <FilterDropDown
            title="نوع پیگیری: همه موارد"
            items={TYPE_FILTER_ITEMS}
            value={typeFilter}
            onChange={setTypeFilter}
            className="w-full sm:w-auto sm:min-w-[200px]"
          />
        </div>
      </div>

      <h6 className="heading-b6 text-font-default sm:hidden">لیست اقدامات</h6>

      <TableResponsiveOffline
        columns={columns}
        data={rows}
        rowKey="id"
        mobile={mobile}
        isLoading={isLoading}
        isError={isError}
        onRefetch={refetch}
        variant="primary"
        hasFilter={hasFilter}
        filteredEmptyTitle="اقدامی با این مشخصات پیدا نشد"
        filteredEmptyDescription="عبارت جستجو یا فیلتر نوع پیگیری را تغییر دهید."
        emptyState={{
          title: "هنوز اقدامی ثبت نشده",
          subtitle:
            "با ثبت اقدام جدید، پیگیری‌های این فرصت فروش اینجا دیده می‌شوند.",
        }}
        className={isFetching && !isLoading ? "min-w-0 opacity-70" : "min-w-0"}
      />

      <AddFollowUpModal
        ref={formRef}
        opportunityId={opportunityId}
        isPending={isCreating}
        onSubmit={handleSubmit}
      />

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

export default OpportunityFollowUps;
