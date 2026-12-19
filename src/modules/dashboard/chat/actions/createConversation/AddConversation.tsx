"use client";

import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import AddConversationModal from "./AddConversationModal";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const AddConversation = () => {
  const formRef = useModalRef();
  const { canOperate } = usePlanAccess();
  const canWriteChat = canOperate("chat");
  const notifyPlanLock = useNotifyPlanLock();

  const handleOpen = () => {
    if (!canWriteChat) {
      notifyPlanLock?.("chat");
      return;
    }
    formRef.current.open();
  };

  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        iconLeft={<IconAdd />}
        className="w-full"
        planLocked={!canWriteChat} planFeature="chat"
      >
        گفتگو جدید
      </Button>

      <AddConversationModal ref={formRef} />
    </>
  );
};

export default AddConversation;
