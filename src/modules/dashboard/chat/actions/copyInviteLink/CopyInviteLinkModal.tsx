"use client";

import { ResponsiveModal } from "st/components/Modal";
import { useModalController, useModalRef } from "st/hooks/ModalRef";
import { CopyInviteLink } from "./CopyInviteLink";
import Button from "st/components/Button";

type Props = {
  inviteLink: string;
};

const CopyInviteLinkModal = ({ inviteLink }: Props) => {
  const ref = useModalRef();
  const { isOpen, setIsOpen } = useModalController({ ref });

  const handleOpen = () => ref.current.open();
  return (
    <>
      <Button size="lg" onPress={handleOpen} color="ghost" className="w-full">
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
