"use client";

import { ResponsiveModal } from "st/components/Modal";
import { useModalController, useModalRef } from "st/hooks/ModalRef";
import { CopyInviteLink } from "./CopyInviteLink";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";

type Props = {
  inviteLink: string;
  className?: string;
};

const CopyInviteLinkModal = ({ inviteLink, className }: Props) => {
  const ref = useModalRef();
  const { isOpen, setIsOpen } = useModalController({ ref });

  const handleOpen = () => ref.current.open();
  return (
    <>
      <Button
        size="lg"
        onPress={handleOpen}
        color="ghost"
        variant="outlined"
        className={cn("w-full", className)}
      >
        لینک گفتگو
      </Button>
      <ResponsiveModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        modalClassName="max-w-xl!"
        desktopModalClassName="w-[550px]"
      >
        <CopyInviteLink link={inviteLink} onClose={() => setIsOpen(false)} />
      </ResponsiveModal>
    </>
  );
};

export default CopyInviteLinkModal;
