"use client";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import DisableLinkModal from "./EndConversationModal";
import { cn } from "st/utils/utils";

const EndConversation = ({
  className,
  isDisabled,
  planLocked,
  planFeature,
}: {
  className?: string;
  isDisabled?: boolean;
  planLocked?: boolean;
  planFeature?: string;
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
        planLocked={planLocked}
        planFeature={planFeature}
      >
        خاتمه گفتگو
      </Button>

      <DisableLinkModal ref={ref} />
    </>
  );
};

export default EndConversation;
