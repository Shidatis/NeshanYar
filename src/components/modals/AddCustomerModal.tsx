"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  AddCustomerFormContent,
  type CreatedCustomerOption,
} from "./AddCustomerFormContent";

const AddCustomerModal = ({
  ref,
  onCreated,
}: {
  ref: ModalRefType;
  onCreated?: (customer: CreatedCustomerOption) => void;
}) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="w-[550px]"
    >
      <AddCustomerFormContent
        onCancel={() => setIsOpen(false)}
        onCreated={onCreated}
      />
    </ResponsiveModal>
  );
};

export default AddCustomerModal;
