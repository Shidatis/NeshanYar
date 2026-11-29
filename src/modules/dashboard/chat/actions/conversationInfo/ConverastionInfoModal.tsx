"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ConversationInfoContent from "./ConversationInfoContent";
import EndConversation from "../endConversation/EndConversation";
import DisableLink from "../disableLink/DisableLink";
import Button from "st/components/Button";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";

type Props = {
  ref: ModalRefType;
  data: ConversationInfoData;
};

const ConverastionInfoModal = ({ ref, data }: Props) => {
  const { isOpen, setIsOpen } = useModalController({ ref });

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="max-w-3xl!"
      desktopModalClassName="w-[550px]"
      sheetBreakpoints={["xs", "sm", "md"]}
    >
      <ConversationInfoContent data={data} />
      <div className="gap-16x pt-12x border-border-subtle grid w-full grid-cols-2 border-t border-dashed md:grid-cols-3">
        <EndConversation className="md:order-2" />
        <DisableLink className="md:order-3" />
        <Button
          size="lg"
          color="ghost"
          onPress={() => setIsOpen(false)}
          className="col-span-2 w-full md:col-span-1"
        >
          بازگشت
        </Button>
      </div>
    </ResponsiveModal>
  );
};

export default ConverastionInfoModal;
