"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { AddSaleChanceFormContent } from "./AddSaleChanceFormContent";

type Props = {
  ref: ModalRefType;
  customerId?: string;
  customerName?: string;
  onSuccess?: () => void;
};

const AddSaleChanceModal = ({
  ref,
  customerId,
  customerName,
  onSuccess,
}: Props) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="max-w-xl!"
      desktopModalClassName="w-[550px]"
    >
      <AddSaleChanceFormContent
        onCancel={() => setIsOpen(false)}
        onSuccess={onSuccess}
        customerId={customerId}
        customerName={customerName}
      />
    </ResponsiveModal>
  );
};

export default AddSaleChanceModal;
