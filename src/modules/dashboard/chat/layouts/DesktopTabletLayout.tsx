"use client";
import { useState } from "react";
import InfoPanel from "../components/InfoPanel";
import { Conversation, ConversationInfoData } from "../types/chat";
import ConversationList from "@/modules/dashboard/chat/components/ConversationList";
import { ListContainer } from "st/components/ListContainer";
import { GetApi } from "st/constants/api";
import ChatView from "../components/ChatView";
interface DesktopTabletLayoutProps {
  infoData: ConversationInfoData;
}
const DesktopTabletLayout = ({ infoData }: DesktopTabletLayoutProps) => {
  const [isPanelOpen, setIsPanelOpen] = useState(true);

  function handleSelectChat(id: string) {
    console.log(`chat ${id} selected`);
  }
  function handleChatPin(id: string) {
    console.log(`chat ${id} pinned`);
  }
  return (
    <div className="flex h-full min-h-0">
      {/* ۱. لیست: روی موبایل فقط وقتی گفتگویی انتخاب نشده */}
      {/* <aside className="w-80 shrink-0 border-e ...">
  </aside> */}
      <ListContainer url={GetApi.customers.url} queryKey={GetApi.customers.key}>
        <ConversationList />
      </ListContainer>

      {/* ۲. چت */}
      <ChatView />
      {/* <main className="flex min-w-0 flex-1 flex-col">
    <ChatHeader />
    <MessageList />
    <MessageInput />
  </main> */}

      {/* ۳. پنل اطلاعات: فقط دسکتاپ و فقط وقتی باز است */}
      {/* {isPanelOpen && (
        <div className="hidden min-h-0 lg:flex">
          <InfoPanel data={infoData} />
        </div>
      )} */}
    </div>
  );
};

export default DesktopTabletLayout;
