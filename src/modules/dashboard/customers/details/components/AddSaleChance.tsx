"use client";

import AddSaleChanceTutorialModal from "@/components/modals/AddSaleChanceTutorialModal";
import { AddSaleChanceFormContent } from "@/modules/dashboard/customers/details/components/AddSaleChanceFormContent";
import { IconAdd } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import { ResponsiveModal } from "st/components/Modal";
import { useModalRef } from "st/hooks/ModalRef";
import { useMediaQuery } from "st/hooks/useMediaQuery";

type Props = {
  customerId?: string;
  customerName?: string;
  isFirstOpportunity?: boolean;
};

const AddSaleChance = ({ customerId, customerName, isFirstOpportunity = false }: Props) => {
  const isMobile = useMediaQuery("(max-width: 480px)");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const tutorialRef = useModalRef();

  const handleOpen = () => {
    if (isFirstOpportunity) {
      tutorialRef.current.open();
      return;
    }
    setIsFormOpen(true);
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

      <ResponsiveModal
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        modalClassName="max-w-xl!"
        desktopModalClassName="w-[550px]"
      >
        <AddSaleChanceFormContent
          onCancel={() => setIsFormOpen(false)}
          customerId={customerId}
          customerName={customerName}
        />
      </ResponsiveModal>
    </>
  );
};

export default AddSaleChance;
