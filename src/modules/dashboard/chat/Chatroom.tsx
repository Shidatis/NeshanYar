"use client";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import DesktopTabletLayout from "./layouts/DesktopTabletLayout";
import { useActiveConversation } from "./hooks/useActiveConversation";
import { useStaffChatRealtime } from "./hooks/useChatRealtime";
import MobileLayout from "./layouts/MobileLayout";

const Chatroom = () => {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { activeId, select, clear } = useActiveConversation();
  useStaffChatRealtime();

  if (isMobile === undefined) return null;

  return isMobile ? (
    <MobileLayout activeId={activeId} onSelect={select} onBack={clear} />
  ) : (
    <DesktopTabletLayout activeId={activeId} onSelect={select} />
  );
};

export default Chatroom;
