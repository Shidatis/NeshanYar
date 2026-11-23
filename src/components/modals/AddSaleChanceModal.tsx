"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import type { ComboOption } from "st/components/Form/Combobox/Combobox";
import { AddSaleChanceFormContent } from "./AddSaleChanceFormContent";

type Props = {
  ref: ModalRefType;
  customerId?: string;
  customerName?: string;
  onSuccess?: () => void;
  onCreated?: (opportunity: ComboOption) => void;
};

const AddSaleChanceModal = ({
  ref,
  customerId,
  customerName,
  onSuccess,
  onCreated,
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
        onCreated={onCreated}
        customerId={customerId}
        customerName={customerName}
      />
    </ResponsiveModal>
  );
};

export default AddSaleChanceModal;
