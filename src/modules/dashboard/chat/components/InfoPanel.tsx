"use client";
import ConversationInfoContent from "@/modules/dashboard/chat/actions/conversationInfo/ConversationInfoContent";
import EndConversation from "@/modules/dashboard/chat/actions/endConversation/EndConversation";
import DisableLink from "@/modules/dashboard/chat/actions/disableLink/DisableLink";
import { useActiveConversation } from "../hooks/useActiveConversation";
import { useApiQuery } from "st/hooks/useApi";
import { GetApi } from "st/constants/api";
import LoadingSpinner from "st/components/LoadingSpinner";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const InfoPanel = () => {
  const { canOperate } = usePlanAccess();
  const canWriteChat = canOperate("chat");
  const chatId = useActiveConversation().activeId ?? "";
  const { data, isLoading } = useApiQuery<{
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

  if (isLoading) return <LoadingSpinner />;
  return (
    <aside className="border-border-default flex h-full min-h-0 w-80 shrink-0 flex-col border-s">
      <ConversationInfoContent
        data={{
          related: {
            title: conversationInfoData?.related?.typeLabel ?? "---",
            stage: conversationInfoData?.related?.stageLabel ?? "---",
          },
          customerPhone: conversationInfoData.customerPhone ?? "2223334",
          subject: conversationInfoData.subject,
          chatId: chatId,
        }}
      />
      <div className="gap-8x p-16x flex shrink-0 flex-col">
        <h6 className="heading-b6 text-font-default">مدیریت گفتگو</h6>
        {conversationInfoData && (
          <EndConversation
            className="w-full"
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
            className="w-full"
            planLocked={!canWriteChat} planFeature="chat" isDisabled={canWriteChat && (conversationInfoData.accessRevoked)}
          />
        )}
      </div>
    </aside>
  );
};

export default InfoPanel;
