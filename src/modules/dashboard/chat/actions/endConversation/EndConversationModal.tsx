"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import Button from "st/components/Button";
import { IconClose } from "icons";
import { useActiveConversation } from "../../hooks/useActiveConversation";
import { useApiMutation } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";

type Props = {
  ref: ModalRefType;
};

const EndConversationModal = ({ ref }: Props) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const activeId = useActiveConversation().activeId;
  const { mutate: endConversation, isPending } = useApiMutation({
    url: SendApi.conversationAction(activeId, "end"),
    invalidateQueries: [
      GetApi.conversationDetail.key(activeId),
      GetApi.conversations.key,
    ],
    method: "POST",
    onSuccess: () => {
      setIsOpen(false);
    },
  });
  const handleEndConversation = () => {
    endConversation(activeId);
  };

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="max-w-xl!"
      desktopModalClassName="w-[550px]"
    >
      <div className="gap-24x flex flex-col">
        <div className="pb-12x border-border-default flex w-full flex-col items-start justify-between border-b border-dashed md:flex-row md:items-center md:border-0 md:pb-0">
          <h6 className="heading-b6 text-font-default">خاتمه گفتگو</h6>
          <Button
            shape="rounded"
            color="ghost"
            className="hidden md:block"
            onPress={() => setIsOpen(false)}
            iconLeft={<IconClose />}
            aria-label="بستن"
            iconOnly
          />
        </div>
        <div className="gap-24x flex flex-col text-center">
          <p className="body-base text-font-default">
            در صورت خاتمه دادن به گفتگو، مشتری دیگر امکان ارسال پیام به شما را
            نخواهد داشت. تاریخچه گفتگو حفظ می‌شود.
          </p>
          <p className="body-base text-font-default">
            از انجام این عملیات اطمینان حاصل کنید.
          </p>
        </div>
        <div className="gap-16x pt-12x border-border-subtle grid w-full grid-cols-1 border-t border-dashed sm:grid-cols-2">
          <Button
            size="lg"
            color="error"
            className="sm:order-2"
            isPending={isPending}
            onPress={handleEndConversation}
          >
            تایید عملیات
          </Button>
          <Button size="lg" color="ghost" onPress={() => setIsOpen(false)}>
            لغو و بازگشت
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
};

export default EndConversationModal;
