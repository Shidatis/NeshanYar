"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { AddCustomerFormContent } from "./AddCustomerFormContent";

const AddCustomerModal = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[550px]"
    >
      <AddCustomerFormContent onCancel={() => setIsOpen(false)} />
    </ResponsiveModal>
  );
};

export default AddCustomerModal;
