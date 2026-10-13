"use client";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import {
  type SelectedSalesOpportunity,
} from "./AddSalesOpportunityContent";
import AddSalesOpportunityContent from "./AddSalesOpportunityContent";

export type { SelectedSalesOpportunity };

const SalesOpportunitySelectionModal = ({
  ref,
  customerName,
  customerPhone,
  opportunityName,
  onSelect,
}: {
  ref: ModalRefType;
  customerName?: string;
  customerPhone?: string;
  opportunityName?: string;
  onSelect: (customer: SelectedSalesOpportunity) => void;
}) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      desktopModalClassName="max-w-xl!"
      modalClassName="w-[calc(100%-16px)] max-w-xl!"
    >
      <AddSalesOpportunityContent
        onCancel={() => setIsOpen(false)}
        opportunityName={opportunityName}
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

export default SalesOpportunitySelectionModal;
