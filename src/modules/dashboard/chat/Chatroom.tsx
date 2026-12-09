"use client";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import DesktopTabletLayout from "./layouts/DesktopTabletLayout";
import { useActiveConversation } from "./hooks/useActiveConversation";
import { useStaffChatRealtime } from "./hooks/useChatRealtime";
import MobileLayout from "./layouts/MobileLayout";

const Chatroom = () => {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const { activeId, select, clear } = useActiveConversation();
  useStaffChatRealtime(activeId);

  if (isMobile === undefined) return null;

  return (
    <div className="h-full min-h-0">
      {isMobile ? (
        <MobileLayout activeId={activeId} onSelect={select} onBack={clear} />
      ) : (
        <DesktopTabletLayout activeId={activeId} onSelect={select} />
      )}
    </div>
  );
};

export default Chatroom;
