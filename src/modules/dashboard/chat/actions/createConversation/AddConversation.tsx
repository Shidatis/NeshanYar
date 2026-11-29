"use client";

import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import AddConversationModal from "./AddConversationModal";

const AddConversation = () => {
  const formRef = useModalRef();

  const handleOpen = () => formRef.current.open();

  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        iconLeft={<IconAdd />}
        className="w-full sm:w-fit"
      >
        گفتگو جدید
      </Button>

      <AddConversationModal ref={formRef} />
    </>
  );
};

export default AddConversation;
