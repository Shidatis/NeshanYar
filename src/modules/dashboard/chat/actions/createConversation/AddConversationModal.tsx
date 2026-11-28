"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import { CreateConversationFormContent } from "./CreateConversation";

type Props = {
  ref: ModalRefType;
};

const AddConversationModal = ({ ref }: Props) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="max-w-xl!"
      desktopModalClassName="w-[550px]"
    >
      <CreateConversationFormContent onCancel={() => setIsOpen(false)} />
    </ResponsiveModal>
  );
};

export default AddConversationModal;
