"use client";
import ConversationInfoContent from "@/modules/dashboard/chat/actions/conversationInfo/ConversationInfoContent";
import type { ConversationInfoData } from "@/modules/dashboard/chat/types/chat";
import EndConversation from "@/modules/dashboard/chat/actions/endConversation/EndConversation";
import DisableLink from "@/modules/dashboard/chat/actions/disableLink/DisableLink";

const InfoPanel = ({ data }: { data: ConversationInfoData }) => (
  <aside className="border-border-default flex h-full min-h-0 w-80 shrink-0 flex-col border-s">
    <ConversationInfoContent data={data} />
    <div className="gap-8x p-16x flex shrink-0 flex-col">
      <h6 className="heading-b6 text-font-default">مدیریت گفتگو</h6>
      <EndConversation className="w-full" />
      <DisableLink className="w-full" />
    </div>
  </aside>
);

export default InfoPanel;
