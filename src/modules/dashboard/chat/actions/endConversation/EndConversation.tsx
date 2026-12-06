"use client";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import DisableLinkModal from "./EndConversationModal";
import { cn } from "st/utils/utils";

const EndConversation = ({
  className,
  isDisabled,
}: {
  className?: string;
  isDisabled?: boolean;
}) => {
  const ref = useModalRef();

  const handleOpen = () => ref.current.open();

  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        color="ghost"
        className={cn("w-full", className)}
        isDisabled={isDisabled}
      >
        خاتمه گفتگو
      </Button>

      <DisableLinkModal ref={ref} />
    </>
  );
};

export default EndConversation;
