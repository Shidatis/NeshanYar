import React, { useState } from "react";
import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ModalHeader from "../ModalHeader";
import Combobox from "st/components/Form/Combobox/Combobox";
import ModalFooter from "../ModalFooter";

/** مدال تغییر  وضعیت سفارش */
const ChangeOrderStatus = ({ ref }: { ref: ModalRefType }) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  const [status, setStatus] = useState(null);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="change-order-status"
    >
      <ModalHeader
        title="تغییر وضعیت سفارش"
        description="تابلو سردر فروشگاه آریا"
        onOpenChange={setIsOpen}
      />
      <Combobox
        label="تغییر وضعیت"
        value={status}
        onChange={setStatus}
        portal
        hasClear={false}
      />
      <ModalFooter onOpenChange={setIsOpen} submitButtonText="ذخیره تغییرات" />
    </ResponsiveModal>
  );
};

export default ChangeOrderStatus;
