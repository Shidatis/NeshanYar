"use client";

import AddSaleChanceModal from "@/components/modals/AddSaleChanceModal";
import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import { useMediaQuery } from "st/hooks/useMediaQuery";

type Props = {
  customerId?: string;
  customerName?: string;
  isFirstOpportunity?: boolean;
};

const AddSaleChance = ({ customerId, customerName, isFirstOpportunity = false }: Props) => {
  const isMobile = useMediaQuery("(max-width: 480px)");
  const formRef = useModalRef();
  const tutorialRef = useModalRef();

  const handleOpen = () => {
    if (isFirstOpportunity) {
      tutorialRef.current.open();
      return;
    }
    formRef.current.open();
  };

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
