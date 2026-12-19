"use client";
import Button from "st/components/Button";
import { useModalRef } from "st/hooks/ModalRef";
import DisableLinkModal from "./DisableLinkModal";
import { cn } from "st/utils/utils";

const DisableLink = ({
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
        color="error"
        className={cn("w-full", className)}
        isDisabled={isDisabled}
        planLocked={planLocked}
        planFeature={planFeature}
      >
        لغو لینک دسترسی
      </Button>

      <DisableLinkModal ref={ref} />
    </>
  );
};

export default DisableLink;
