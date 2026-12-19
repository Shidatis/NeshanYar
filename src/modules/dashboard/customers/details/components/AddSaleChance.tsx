"use client";
import dynamic from "next/dynamic";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { useUserProgress } from "st/store/user";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddSaleChanceModal = dynamic(() => import("@/components/modals/AddSaleChanceModal"), {
  ssr: false,
});

type Props = {
  customerId?: string;
  customerName?: string;
};

const AddSaleChance = ({ customerId, customerName }: Props) => {
  const isMobile = useMediaQuery("(max-width: 480px)");
  const formRef = useModalRef();
  const tutorialRef = useModalRef();
  const { hasSalesOpportunity } = useUserProgress();
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();

  const handleOpen = () => {
    if (!canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    (hasSalesOpportunity ? formRef : tutorialRef).current.open();
  };

  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        iconLeft={!isMobile ? <IconAdd /> : undefined}
        className="w-full sm:w-fit"
        planLocked={!canWriteCrm} planFeature="crm"
      >
        ایجاد فرصت فروش
      </Button>

      <AddSaleChanceTutorialModal
        ref={tutorialRef}
        customerId={customerId}
        customerName={customerName}
      />

      <AddSaleChanceModal
        ref={formRef}
        customerId={customerId}
        customerName={customerName}
      />
    </>
  );
};

export default AddSaleChance;
