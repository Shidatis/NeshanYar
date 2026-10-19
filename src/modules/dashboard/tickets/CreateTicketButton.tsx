"use client";

import { IconAdd } from "icons";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import CreateTicketModal from "./CreateTicketModal";

const CreateTicketButton = () => {
  const createRef = useModalRef();

  return (
    <>
      <Button
        iconLeft={<IconAdd className="shrink-0" />}
        className="w-full shrink-0 md:w-auto"
        onPress={() => createRef.current?.open()}
      >
        ایجاد تیکت جدید
      </Button>
      <CreateTicketModal ref={createRef} />
    </>
  );
};

export default CreateTicketButton;
