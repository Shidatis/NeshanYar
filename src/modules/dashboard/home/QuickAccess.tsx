"use client";
import DashboardCard from "@/components/DashboardCard";
import AddCustomerModal from "@/components/modals/AddCustomerModal";
import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import { IconAdd, IconPlay, IconWalletMoney } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { cn } from "st/utils/utils";

const QuickAccess = () => {
  const createCustomerTutorialRef = useModalRef();
  const createCustomerRef = useModalRef();

  return (
    <div className="gap-24x p-24x col-span-2 flex flex-col md:p-0 lg:order-2 lg:col-span-1 lg:h-full">
      {/* Mobile: title outside (282:17588) */}
      <h5 className="heading-b5 text-font-default md:hidden">
        دسترسی‌های سریع
      </h5>

      <DashboardCard
        className={cn(
          "gap-16x rounded-16r md:p-24x flex flex-col p-0 lg:h-full",
          "md:bg-surface-default bg-transparent",
        )}
      >
        {/* Tablet/Desktop: title inside (64:6805 / 282:10386) */}
        <h5 className="heading-b5 text-font-default hidden text-start md:block">
          دسترسی‌های سریع
        </h5>

        {/* Desktop / Tablet: 2-col grid + full-width accent */}
        <div className="gap-16x hidden w-full flex-col md:flex">
          <div className="gap-16x flex w-full">
            <Button
              className="flex-1"
              color="primary"
              iconLeft={<IconAdd />}
              onPress={() => createCustomerTutorialRef.current.open()}
            >
              افزودن مشتری جدید
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd />}
            >
              ثبت سفارش
            </Button>
          </div>
          <div className="gap-16x flex w-full">
            <Button className="flex-1" color="secondary" iconLeft={<IconAdd />}>
              افزودن پروژه جدید
            </Button>
            <Button
              className="flex-1"
              variant="outlined"
              color="secondary"
              iconLeft={<IconWalletMoney />}
            >
              دریافت وام
            </Button>
          </div>
          <Button
            className="w-full"
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay />}
          >
            فیلم‌های آموزشی
          </Button>
        </div>

        {/* Mobile: stacked full-width buttons (282:17588) */}
        <div className="gap-12x flex w-full flex-col md:hidden">
          <Button
            className="w-full"
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay />}
          >
            فیلم‌های آموزشی
          </Button>
          <Button
            className="w-full"
            color="primary"
            iconLeft={<IconAdd />}
            onPress={() => createCustomerTutorialRef.current.open()}
          >
            افزودن مشتری جدید
          </Button>
          <Button className="w-full" color="secondary" iconLeft={<IconAdd />}>
            افزودن پروژه جدید
          </Button>
          <Button
            className="w-full"
            variant="outlined"
            color="primary"
            iconLeft={<IconAdd />}
          >
            ثبت سفارش
          </Button>
          <Button
            className="w-full"
            variant="outlined"
            color="secondary"
            iconLeft={<IconWalletMoney />}
          >
            دریافت وام
          </Button>
        </div>
      </DashboardCard>
      <AddCustomerTutorialModal
        ref={createCustomerTutorialRef}
        onAddCustomer={() => {
          // alert('x')
          createCustomerRef.current.open();
          createCustomerTutorialRef.current.close();
        }}
      />
      <AddCustomerModal ref={createCustomerRef} />
    </div>
  );
};

export default QuickAccess;
