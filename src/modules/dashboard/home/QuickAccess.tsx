"use client";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import DashboardCard from "@/components/DashboardCard";
import AddCustomerTutorialModal from "@/components/modals/AddCustomerTutorialModal";
import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { IconAdd, IconPen, IconPlay, IconWalletMoney } from "icons";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";
import { useModalRef } from "st/hooks/ModalRef";
import { useUserProgress } from "st/store/user";
import { cn } from "st/utils/utils";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import styles from "./QuickAccess.module.css";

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

const raised = (delayClass: string | undefined, lipClass: string) =>
  cn(styles.shine, styles.depth, delayClass, lipClass);

const QuickAccess = () => {
  const router = useRouter();
  const customerRef = useModalRef();
  const customerTutorialRef = useModalRef();
  const saleChanceRef = useModalRef();
  const saleChanceTutorialRef = useModalRef();
  const loanCustomerRef = useModalRef();
  const { hasCustomer, hasSalesOpportunity } = useUserProgress();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const canWriteLoans = canOperate("loans");
  const notifyPlanLock = useNotifyPlanLock();

  const openAddCustomer = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasCustomer ? customerRef : customerTutorialRef).current.open();
  };
  const openAddSaleChance = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasSalesOpportunity
      ? saleChanceRef
      : saleChanceTutorialRef
    ).current.open();
  };
  const openLoan = () => {
    if (!canWriteLoans) {
      notifyPlanLock?.("loans");
      return;
    }
    loanCustomerRef.current.open();
  };
  const openDesign = () => {
    if (AllTab.design.link) router.push(AllTab.design.link);
  };
  const openTutorials = () => {
    if (AllTab.help.link) router.push(AllTab.help.link);
  };

  return (
    <div className="bg-surface-dash-quick gap-8x lg:gap-16x p-24x col-span-2 flex flex-col md:bg-transparent md:p-0 lg:col-span-1 lg:h-full">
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
        <div className="gap-8x hidden w-full flex-col md:flex">
          <div className="gap-8x flex w-full">
            <Button
              className={cn("flex-1", raised(undefined, styles.lipPrimary))}
              color="primary"
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddCustomer}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              افزودن مشتری جدید
            </Button>
            <Button
              className={cn("flex-1", raised(styles.delay1, styles.lipPrimarySoft))}
              variant="outlined"
              color="primary"
              iconLeft={<IconAdd className="shrink-0" />}
              onPress={openAddSaleChance}
              planLocked={!canWriteCrm} planFeature="crm"
            >
              فرصت فروش
            </Button>
          </div>
          <div className="gap-8x flex w-full">
            <Button
              className={cn("flex-1", raised(styles.delay2, styles.lipSecondary))}
              color="secondary"
              iconLeft={<IconPen className="shrink-0" />}
              onPress={openDesign}
            >
              صفحه طراحی
            </Button>
            <Button
              className={cn("flex-1", raised(styles.delay3, styles.lipSecondarySoft))}
              variant="outlined"
              color="secondary"
              iconLeft={<IconWalletMoney className="shrink-0" />}
              onPress={openLoan}
              planLocked={!canWriteLoans} planFeature="loans"
            >
              دریافت وام
            </Button>
          </div>
          <Button
            className={cn("w-full", raised(styles.delay4, styles.lipAccent))}
            variant="outlined"
            color="accent"
            iconLeft={<IconPlay className="shrink-0" />}
            onPress={openTutorials}
          >
            فیلم‌های آموزشی
          </Button>
        </div>

        <div className="gap-12x grid w-full grid-cols-2 md:hidden">
          <Button
            className={cn("px-8x w-full", raised(undefined, styles.lipPrimary))}
            color="primary"
            onPress={openAddCustomer}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            افزودن مشتری جدید
          </Button>
          <Button
            className={cn("px-8x w-full", raised(styles.delay1, styles.lipPrimarySoft))}
            variant="outlined"
            color="primary"
            onPress={openAddSaleChance}
            planLocked={!canWriteCrm} planFeature="crm"
          >
            فرصت فروش
          </Button>
          <Button
            className={cn("px-8x w-full", raised(styles.delay2, styles.lipSecondary))}
            color="secondary"
            onPress={openDesign}
          >
            صفحه طراحی
          </Button>
          <Button
            className={cn("px-8x w-full", raised(styles.delay3, styles.lipSecondarySoft))}
            variant="outlined"
            color="secondary"
            onPress={openLoan}
            planLocked={!canWriteLoans} planFeature="loans"
          >
            دریافت وام
          </Button>
          <Button
            className={cn(
              "col-span-2 w-full",
              raised(styles.delay4, styles.lipAccent),
            )}
            variant="outlined"
            color="accent"
            onPress={openTutorials}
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
