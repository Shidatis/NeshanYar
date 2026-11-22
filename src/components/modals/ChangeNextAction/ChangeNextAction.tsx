import React, { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "../ModalHeader";
import Combobox from "st/components/Form/Combobox/Combobox";
import ModalFooter from "../ModalFooter";

/** مدال تغییر  پیگیری بعدی سفارش */
const ChangeNextAction = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  const [status, setStatus] = useState(null);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="change-next-action"
    >
      <ModalHeader
        title="تغییر پیگیری بعدی سفارش"
        description="تابلو سردر فروشگاه آریا"
        onOpenChange={setIsOpen}
      />
      <Combobox label="پیگیری بعدی" value={status} onChange={setStatus} portal />
      <ModalFooter onOpenChange={setIsOpen} submitButtonText="ذخیره تغییرات" />
    </ResponsiveModal>
  );
};

export default ChangeNextAction;
