"use client";

import { ResponsiveModal } from "st/components/Modal";
import { ModalRefType, useModalController } from "st/hooks/ModalRef";
import ConversationInfoContent from "./ConversationInfoContent";
import EndConversation from "../endConversation/EndConversation";
import DisableLink from "../disableLink/DisableLink";
import Button from "st/components/Button";
import { useActiveConversation } from "../../hooks/useActiveConversation";
import { GetApi } from "st/constants/api";
import { useApiQuery } from "st/hooks/useApi";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
export type Related = {
  typeLabel: string;
  title: string;
  stageLabel: string;
};
type Props = {
  ref: ModalRefType;
};

const ConverastionInfoModal = ({ ref }: Props) => {
  const { canOperate } = usePlanAccess();
  const canWriteChat = canOperate("chat");
  const { isOpen, setIsOpen } = useModalController({ ref });
  const chatId = useActiveConversation().activeId ?? "";
  const { data } = useApiQuery<{
    data: {
      related: { typeLabel: string; stageLabel: string };
      status: string;
      accessRevoked: boolean;
      customerPhone: string;
      displayName: string;
      subject: string;
    };
  }>({
    url: chatId ? GetApi.conversationDetail.url(chatId) : "",
    queryKey: chatId
      ? GetApi.conversationDetail.key(chatId)
      : ["conversation-detail-empty"],
    queryOptions: { enabled: Boolean(chatId) },
  });
  const conversationInfoData = data?.data as {
    related: { typeLabel: string; stageLabel: string };
    status: string;
    accessRevoked: boolean;
    customerPhone: string;
    displayName: string;
    subject: string;
  };
  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalClassName="max-w-3xl!"
      desktopModalClassName="w-[550px]"
      sheetBreakpoints={["xs", "sm", "md"]}
    >
      <ConversationInfoContent
        data={{
          related: {
            title: conversationInfoData?.related?.typeLabel ?? "---",
            stage: conversationInfoData?.related?.stageLabel ?? "---",
          },
          customerPhone: conversationInfoData?.customerPhone,
          subject: conversationInfoData?.subject,
          chatId: chatId,
        }}
      />
      <div className="gap-16x pt-12x border-border-subtle grid w-full grid-cols-2 border-t border-dashed md:grid-cols-3">
        {conversationInfoData && (
          <EndConversation
            className="md:order-2"
            planLocked={!canWriteChat}
            planFeature="chat"
            isDisabled={
              canWriteChat &&
              (conversationInfoData.accessRevoked ||
                conversationInfoData.status?.toLowerCase() === "ended")
            }
          />
        )}
        {conversationInfoData && (
          <DisableLink
            className="md:order-3"
            planLocked={!canWriteChat} planFeature="chat" isDisabled={canWriteChat && (conversationInfoData.accessRevoked)}
          />
        )}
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
