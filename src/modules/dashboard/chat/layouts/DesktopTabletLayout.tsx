"use client";
import { useState } from "react";
import InfoPanel from "../components/InfoPanel";
import ConversationList from "@/modules/dashboard/chat/components/ConversationList";
import ChatView from "../components/ChatView";
interface DesktopTabletLayoutProps {
  activeId: string;
  onSelect: (id: string) => void;
}
const DesktopTabletLayout = ({
  activeId,
  onSelect,
}: DesktopTabletLayoutProps) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const handleTogglePanel = () => {
    setIsPanelOpen((v) => !v);
  };
  return (
    <div className="flex h-full min-h-0">
      <ConversationList activeId={activeId} onSelect={onSelect} />
      {activeId ? (
        <ChatView activeId={activeId} onTogglePanel={handleTogglePanel} />
      ) : (
        <></>
      )}

      {/* ۳. پنل اطلاعات: فقط دسکتاپ و فقط وقتی باز است */}
      {isPanelOpen && (
        <div className="hidden min-h-0 lg:flex">
          <InfoPanel />
        </div>
      )}
    </div>
  );
};

export default DesktopTabletLayout;
