"use client";

import PhoneLink from "@/components/PhoneLink";
import TableMenuAction from "@/components/TableMenuAction";
import type { SalesOpLostItem } from "@/modules/dashboard/opportunity/opportunity.types";
import {
  useDeleteLostSalesOp,
  useRestoreSalesOp,
} from "@/modules/dashboard/opportunity/useSalesOpportunities";
import { IconArrowLeft, IconRefresh, IconTrashBin } from "icons";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import Button from "st/components/Button";
import { ListContainer, useListContainer } from "st/components/ListContainer";
import { ConfirmationModal, type ConfirmationModalRef } from "st/components/Modal";
import {
  Column,
  MobileCardConfig,
  SearchBar,
  SortToggle,
  TableResponsive,
} from "st/components/Table";
import type { SortOption } from "st/components/Table/TableRelated/SortToggle";
import { GetApi, SendApi } from "st/constants/api";
import { AllTab } from "st/constants/tabular";
import { formatCompactPrice } from "st/utils/unitDisplay";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

type FiltersProps = {
  onBack: () => void;
};

type Props = FiltersProps & {

  customerId?: string;
};

const SORT_CYCLE: SortOption[] = ["newest", "oldest"];
const PAGE_SIZE = 10;

const SORT_FIELD = "created_at";

const lastStageText = (row: SalesOpLostItem) =>
  row.lastStageLabel ?? row.lastStage ?? "—";

const mobileBase: Omit<MobileCardConfig<SalesOpLostItem>, "footer"> = {
  title: { field: "title" },
  subtitle: {
    field: "customerName",
    label: "مشتری",
    render: ({ rowData }) => rowData.customerName || "—",
  },
  summary: [
    {
      label: "ارزش تقریبی",
      field: "approximateValueToman",
      render: ({ rowData }) =>
        formatCompactPrice(rowData.approximateValueToman ?? 0),
    },
    {
      label: "آخرین مسیر",
      field: "lastStage",
      render: ({ rowData }) => lastStageText(rowData),
    },
    { type: "divider" },
    {
      label: "تاریخ ثبت",
      field: "createdAt",
      cols: 2,
      hasDateFormatter: true,
    },
  ],
  expanded: [
    {
      label: "شماره تماس",
      field: "customerPhone",
      render: ({ rowData }) => <PhoneLink phone={rowData.customerPhone} />,
    },
    {
      label: "مسئول",
      field: "ownerName",
      render: ({ rowData }) => rowData.ownerName || "—",
    },
  ],
};

const LostOpportunitiesFilters = ({ onBack }: FiltersProps) => {
  const { filters, setFilters } = useListContainer();

  const sort: SortOption = filters.sortDir === "asc" ? "oldest" : "newest";

  return (
    <div className="gap-16x flex w-full min-w-0 flex-col justify-between lg:flex-row lg:items-center">
      <div className="gap-16x flex w-full min-w-0 flex-col sm:flex-row sm:items-center lg:w-auto lg:justify-end">
        <SortToggle
          title="تاریخ ثبت"
          sort={sort}
          SortItems={SORT_CYCLE}
          isActive={sort === "oldest"}
          onChange={(next) =>
            setFilters(
              {
                sortBy: SORT_FIELD,
                sortDir: next === "oldest" ? "asc" : "desc",
              },
              "add",
            )
          }
        />
        <SearchBar
          searchPlaceHolder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
          className="w-full min-w-0 xl:min-w-[420px]"
          search={
            typeof filters.search === "string" ? filters.search : undefined
          }
          onSearchChange={(search) => setFilters({ search }, "add")}
          clear
        />
      </div>
      <Button
        color="ghost"
        iconLeft={<IconArrowLeft />}
        onPress={onBack}
        className="w-full lg:w-fit"
      >
        فرصت‌های فروش
      </Button>
    </div>
  );
};

const LostOpportunities = ({ onBack, customerId }: Props) => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const openDetails = (row: SalesOpLostItem) =>
    router.push(AllTab.opportunityDetail.link(row.id));
  const params = useMemo(
    () => (customerId ? { customerId } : undefined),
    [customerId],
  );

  const deleteConfirmRef = useRef<ConfirmationModalRef>(null);
  const [rowToDelete, setRowToDelete] = useState<SalesOpLostItem | null>(null);

  const { mutate: restoreSalesOp, isPending: isRestoring } =
    useRestoreSalesOp();
  const { mutateAsync: deleteLostSalesOpAsync, isPending: isDeleting } =
    useDeleteLostSalesOp();

  const handleRestore = (row: SalesOpLostItem) => {
    if (!row.id || isRestoring) return;
    restoreSalesOp(undefined, SendApi.restoreSalesOp(row.id));
  };

  const openDeleteConfirm = (row: SalesOpLostItem) => {
    setRowToDelete(row);
    deleteConfirmRef.current?.open();
  };

  const handleConfirmDelete = () => {
    if (!rowToDelete?.id || isDeleting) return;
    void deleteLostSalesOpAsync({
      body: undefined,
      url: SendApi.deleteLostSalesOp(rowToDelete.id),
    })
      .then(() => {
        setRowToDelete(null);
        deleteConfirmRef.current?.close();
      })
      .catch(() => {
        /* toast from useApiMutation */
      });
  };

  const columns: Column<SalesOpLostItem>[] = [
    {
      field: "title",
      title: "عنوان فرصت فروش",
    },
    {
      field: "customerName",
      title: "مشتری",
      render: ({ rowData }) => rowData.customerName || "—",
    },
    {
      field: "approximateValueToman",
      title: "ارزش تقریبی",
      render: ({ rowData }) =>
        formatCompactPrice(rowData.approximateValueToman ?? 0),
    },
    {
      field: "customerPhone",
      title: "شماره تماس",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => <PhoneLink phone={rowData.customerPhone} />,
    },
    {
      field: "ownerName",
      title: "مسئول",
      responsive: { hideBelow: "lg" },
      render: ({ rowData }) => rowData.ownerName || "—",
    },
    {
      field: "lastStage",
      title: "آخرین مسیر",
      render: ({ rowData }) => lastStageText(rowData),
    },
    {
      field: "createdAt",
      title: "تاریخ ثبت",
      hasDateFormatter: true,
    },
    {
      field: "ac",
      title: "عملیات",
      hasFullSize: true,
      width: 120,
      render: ({ rowData }) => (
        <TableMenuAction
          items={[
            {
              id: "view",
              label: "مشاهده فرصت فروش",
              onAction: () => openDetails(rowData),
            },
            {
              id: "restore",
              label: "بازگردانی به لیست فرصت‌های فروش",
              icon: IconRefresh,
              onAction: () => handleRestore(rowData),
              planLocked: !canWriteCrm, planFeature: "crm", isDisabled: canWriteCrm && (isRestoring || isDeleting),
            },
            {
              id: "delete",
              label: "حذف کامل",
              tone: "danger",
              icon: IconTrashBin,
              onAction: () => openDeleteConfirm(rowData),
              planLocked: !canWriteCrm, planFeature: "crm", isDisabled: canWriteCrm && (isRestoring || isDeleting),
            },
          ]}
          ariaLabel="lost-opportunity-action"
        />
      ),
    },
  ];

  const mobile: MobileCardConfig<SalesOpLostItem> = {
    ...mobileBase,
    footer: ({ rowData }) => (
      <div className="gap-4x flex flex-col">
        <Button
          onPress={() => handleRestore(rowData)}
          isPending={isRestoring}
          planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (isDeleting)}
        >
          بازگردانی به لیست فرصت‌های فروش
        </Button>
        <Button
          color="error"
          variant="outlined"
          onPress={() => openDeleteConfirm(rowData)}
          planLocked={!canWriteCrm} planFeature="crm" isDisabled={canWriteCrm && (isRestoring || isDeleting)}
        >
          حذف کامل
        </Button>
      </div>
    ),
  };

  return (
    <>
      <ListContainer
        url={GetApi.salesOpLost.url}
        queryKey={GetApi.salesOpLost.key}
        defaultPageSize={PAGE_SIZE}
        params={params}
      >
        <div className="gap-16x flex w-full max-w-full min-w-0 flex-col overflow-x-hidden">
          <LostOpportunitiesFilters onBack={onBack} />
          <TableResponsive
            onRowClick={openDetails}
            columns={columns}
            className="w-full max-w-full min-w-0"
            title="فرصت‌های از دست‌رفته"
            mobile={mobile}
            emptyState={{
              title: "فرصت از دست‌رفته‌ای ثبت نشده",
              subtitle: "وقتی فرصتی از دست برود، اینجا نمایش داده می‌شود.",
            }}
          />
        </div>
      </ListContainer>
      <ConfirmationModal
        ref={deleteConfirmRef}
        title={`شما در حال حذف کامل فرصت فروش ( ${rowToDelete?.title ?? ""} ) هستید.`}
        description="در صورت تایید، این فرصت از دست‌رفته به‌طور کامل حذف می‌شود و قابل بازگشت نیست. از انجام این عملیات اطمینان حاصل فرمایید."
        confirmButtonText="تایید حذف"
        isSubmiting={isDeleting}
        handleSubmit={handleConfirmDelete}
      />
    </>
  );
};

export default LostOpportunities;
