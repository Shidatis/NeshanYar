"use client";

import HelpVideoPlayer from "@/modules/dashboard/help/HelpVideoPlayer";
import type {
  HelpTutorial,
  HelpVideoPlayerPayload,
} from "@/modules/dashboard/help/help.types";
import { useState } from "react";
import { Modal } from "st/components/Modal";
import { type ModalRef, useModalController } from "st/hooks/ModalRef";

type Props = {
  ref: React.Ref<ModalRef<HelpVideoPlayerPayload>>;
};

const HelpVideoPlayerModal = ({ ref }: Props) => {
  const [tutorial, setTutorial] = useState<HelpTutorial | null>(null);
  const [playlist, setPlaylist] = useState<HelpTutorial[]>([]);

  const { isOpen, setIsOpen } = useModalController<HelpVideoPlayerPayload>({
    ref,
    onOpen: (data) => {
      const items = data?.playlist ?? [];
      const selected =
        items.find((item) => item.id === data?.tutorialId) ?? items[0] ?? null;
      setPlaylist(items);
      setTutorial(selected);
    },
    onClose: () => {
      setTutorial(null);
      setPlaylist([]);
    },
  });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setTutorial(null);
          setPlaylist([]);
        }
      }}
      modalName="HelpVideoPlayerModal"
      modalClassName="w-[min(1000px,92vw)] max-w-[1000px] p-0! overflow-hidden bg-transparent shadow-none"
      dialogClassName="gap-0!"
    >
      {tutorial ? (
        <HelpVideoPlayer
          tutorial={tutorial}
          playlist={playlist}
          onSelectTutorial={setTutorial}
        />
      ) : null}
    </Modal>
  );
};

export default HelpVideoPlayerModal;
