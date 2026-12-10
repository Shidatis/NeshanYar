"use client";
import dynamic from "next/dynamic";
import DashboardCard from "@/components/DashboardCard";
import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { IconAdd, IconPlay, IconWalletMoney } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserProgress } from "st/store/user";
import { cn } from "st/utils/utils";

const AddCustomerModal = dynamic(
  () => import("@/components/modals/AddCustomerModal"),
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

const SelectLoanCustomerModal = dynamic(
  () => import("@/modules/dashboard/loans/components/SelectLoanCustomerModal"),
  {
    ssr: false,
  },
);

const QuickAccess = () => {
  const customerRef = useModalRef();
  const customerTutorialRef = useModalRef();
  const saleChanceRef = useModalRef();
  const saleChanceTutorialRef = useModalRef();
  const loanCustomerRef = useModalRef();
  const { hasCustomer, hasSalesOpportunity } = useUserProgress();

  const openAddCustomer = () =>
    (hasCustomer ? customerRef : customerTutorialRef).current.open();
  const openAddSaleChance = () =>
    (hasSalesOpportunity
      ? saleChanceRef
      : saleChanceTutorialRef
    ).current.open();
  const openLoan = () => loanCustomerRef.current.open();

  return (
    <div className="bg-surface-dash-quick gap-8x lg:gap-16x p-24x col-span-2 flex flex-col md:bg-transparent md:p-0 lg:col-span-1 lg:h-full">
      {/* Mobile: title outside (282:17588) */}
      <h5 className="heading-b5 text-font-default md:hidden">
        دسترسی‌های سریع
      </h5>

      <DashboardCard
        className={cn(
          "gap-16x rounded-16r md:p-24x flex flex-col p-0 lg:h-full",
          "md:bg-surface-dash-quick bg-transparent",
        )}
      >
        <h5 className="heading-b5 text-font-default hidden text-start md:block">
          دسترسی‌های سریع
        </h5>
        {/* Desktop / Tablet: 2-col grid + full-width accent */}
        <div className="gap-8x hidden w-full flex-col md:flex">
          <div className="gap-8x flex w-full">
            <Button
              className="flex-1"
              color="primary"
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddCustomer}
            >
              افزودن مشتری جدید
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddSaleChance}
            >
              فرصت فروش
            </Button>
          </div>
          <div className="gap-8x flex w-full">
            <Button
              className="flex-1"
              color="secondary"
              iconLeft={<IconAdd className="shrink-0" />}
              isDisabled
            >
              تولید و نصب
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="secondary"
              iconLeft={<IconWalletMoney className="shrink-0" />}
              onPress={openLoan}
            >
              دریافت وام
            </Button>
          </div>
          <Button
            className="w-full"
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay className="shrink-0" />}
            isDisabled
          >
            فیلم‌های آموزشی
          </Button>
        </div>

        {/* Mobile: 2-col grid without icons */}
        <div className="gap-12x grid w-full grid-cols-2 md:hidden">
          <Button
            className="px-8x w-full"
            color="primary"
            onPress={openAddCustomer}
          >
            افزودن مشتری جدید
          </Button>
          <Button
            className="px-8x w-full"
            variant="outlined"
            color="primary"
            onPress={openAddSaleChance}
          >
            فرصت فروش
          </Button>
          <Button className="px-8x w-full" color="secondary">
            تولید و نصب
          </Button>
          <Button
            className="px-8x w-full"
            variant="outlined"
            color="secondary"
            onPress={openLoan}
          >
            دریافت وام
          </Button>
          <Button
            className="col-span-2 w-full"
            variant="outlined"
            color="accent"
            isDisabled
          >
            فیلم‌های آموزشی
          </Button>
        </div>
      </DashboardCard>
      <AddCustomerModal ref={customerRef} />
      <AddCustomerTutorialModal ref={customerTutorialRef} />
      <AddSaleChanceModal ref={saleChanceRef} />
      <AddSaleChanceTutorialModal ref={saleChanceTutorialRef} />
      <SelectLoanCustomerModal ref={loanCustomerRef} />
    </div>
  );
};

export default QuickAccess;
