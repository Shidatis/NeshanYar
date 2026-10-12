"use client";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import AddCustomerContent, {
  type SelectedCustomer,
} from "./AddCustomerContent";

export type { SelectedCustomer };

const CustomerSelectionModal = ({
  ref,
  customerName,
  customerPhone,
  onSelect,
}: {
  ref: ModalRefType;
  customerName?: string;
  customerPhone?: string;
  onSelect: (customer: SelectedCustomer) => void;
}) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="max-w-xl!"
      modalClassName="w-[calc(100%-16px)] max-w-xl!"
    >
      <AddCustomerContent
        onCancel={() => setIsOpen(false)}
        customerName={customerName}
        customerPhone={customerPhone}
        onSelect={(customer) => {
          onSelect(customer);
          setIsOpen(false);
        }}
      />
    </ResponsiveModal>
  );
};

export default CustomerSelectionModal;
