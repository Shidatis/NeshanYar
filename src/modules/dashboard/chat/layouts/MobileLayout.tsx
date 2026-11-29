"use client";
import Button from "st/components/Button";
import ConversationList from "../components/ConversationList";
import { IconArrowLeft } from "icons";
import ChatView from "../components/ChatView";
import AddConversation from "../actions/createConversation/AddConversation";

interface MobileLayoutProps {
  activeId: string;
  onSelect: (id: string) => void;
  onBack: () => void;
}
const MobileLayout = ({ activeId, onSelect, onBack }: MobileLayoutProps) => {
  console.log(activeId);
  return (
    <div>
      {!activeId ? (
        <>
          <div className="p-16x shadow-bDefault2 bg-surface-defaultWhite sticky top-0 z-10 w-full">
            <AddConversation />
          </div>
          <ConversationList activeId={activeId} onSelect={onSelect} />
        </>
      ) : (
        <>
          <div className="p-16x shadow-bDefault2 bg-surface-defaultWhite sticky top-0 z-10">
            <Button size="lg" color="ghost" className="w-full" onClick={onBack}>
              <IconArrowLeft width={24} height={24} />
              بازگشت
            </Button>
          </div>
          <ChatView activeId={activeId} />
        </>
      )}
    </div>
  );
};

export default MobileLayout;
