"use client";

import EmptyCard from "@/components/EmptyCard";
import LoansTable from "@/modules/dashboard/loans/LoansTable";
import { IconAdd } from "icons";
import { useParams, useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useListContainer } from "st/components/ListContainer";
import { SearchBar } from "st/components/Table";
import Tag from "st/components/Tag";
import { AllTab } from "st/constants/tabular";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const STATUS_TAGS = [
  { id: "all", label: "همه" },
  { id: "under_review", label: "جدید" },
  { id: "approved", label: "پذیرفته شده" },
  { id: "rejected", label: "رد شده" },
] as const;

type LoansListResponse = {
  items?: unknown[];
  data?:
    | unknown[]
    | {
        items?: unknown[];
      };
};

const getLoanItems = (response: LoansListResponse | undefined): unknown[] => {
  if (!response) return [];
  if (Array.isArray(response.items)) return response.items;
  if (Array.isArray(response.data)) return response.data;
  if (
    response.data &&
    typeof response.data === "object" &&
    Array.isArray(response.data.items)
  ) {
    return response.data.items;
  }
  return [];
};

const CustomerLoans = () => {
  const router = useRouter();
  const { id: customerId } = useParams<{ id: string }>();
  const { data, isLoading, isError, filters, setFilters } = useListContainer();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");

  const activeStatus =
    typeof filters.status === "string" ? filters.status : "all";
  const hasSearchOrStatus =
    Boolean(String(filters.search ?? "").trim()) || Boolean(filters.status);
  const items = getLoanItems(data as LoansListResponse | undefined);
  const isEmpty =
    !isLoading && !isError && !hasSearchOrStatus && items.length === 0;

  const openNewLoan = () => {
    if (!customerId) return;
    router.push(
      `${AllTab.loans.link}/new?${new URLSearchParams({
        customerId: String(customerId),
      })}`,
    );
  };

  if (isEmpty) {
    return (
      <EmptyCard
        title="هنوز وامی برای این مشتری ثبت نشده است"
        description="وام‌های اعطاشده به این مشتری را ثبت کنید تا مبلغ وام، وضعیت بازپرداخت و سوابق پرداخت‌ها را به‌راحتی مدیریت و پیگیری کنید."
        className="bg-surface-default border-0"
        action={
          <Button
            iconLeft={<IconAdd width={24} height={24} />}
            onPress={openNewLoan}
            planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (!customerId)}
          >
            اعطای وام به مشتری
          </Button>
        }
      />
    );
  }

  return (
    <div className="gap-16x flex flex-col">
      <div className="gap-16x flex w-full flex-col lg:flex-row lg:items-center lg:justify-between">
        <SearchBar
          placeholder="جستجو براساس مشتری، پروژه یا مسئول پرونده ..."
          className="w-full lg:max-w-xl"
          search={
            typeof filters.search === "string" ? filters.search : undefined
          }
          onSearchChange={(search) => setFilters({ search }, "add")}
          clear
        />
        <div className="gap-12x flex flex-wrap">
          {STATUS_TAGS.map((tag) => (
            <Tag
              key={tag.id}
              selected={activeStatus === tag.id}
              onChange={() =>
                setFilters(
                  {
                    status: tag.id === "all" ? undefined : tag.id,
                  },
                  "add",
                )
              }
              className="min-w-24 justify-center"
            >
              {tag.label}
            </Tag>
          ))}
        </div>
      </div>

      <Button
        onPress={openNewLoan}
        className="w-full sm:w-fit"
        color="secondary"
        planLocked={!canWriteLoans} planFeature="loans" isDisabled={canWriteLoans && (!customerId)}
      >
        اعطای وام جدید
      </Button>

      <LoansTable />
    </div>
  );
};

export default CustomerLoans;
