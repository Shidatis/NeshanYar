"use client";
import dynamic from "next/dynamic";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { useUserProgress } from "st/store/user";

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

  const handleOpen = () =>
    (hasSalesOpportunity ? formRef : tutorialRef).current.open();

  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        iconLeft={!isMobile ? <IconAdd /> : undefined}
        className="w-full sm:w-fit"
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
