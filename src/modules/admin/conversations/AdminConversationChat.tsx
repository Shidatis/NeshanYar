"use client";

import ChatView from "@/modules/dashboard/chat/components/ChatView";
import { useStaffChatRealtime } from "@/modules/dashboard/chat/hooks/useChatRealtime";
import { IconArrowLeft } from "icons";
import Button from "st/components/Button";
import { useSmartBack } from "st/hooks/useSmartBack";

type Props = {
  conversationId: string;
};

const AdminConversationChat = ({ conversationId }: Props) => {
  const goBack = useSmartBack("/admin/loan-management");
  useStaffChatRealtime();

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <div className="border-border-subtle p-12x flex shrink-0 items-center border-b">
        <Button
          color="ghost"
          className="bg-surface-default w-full sm:w-auto"
          iconLeft={<IconArrowLeft />}
          onPress={goBack}
        >
          بازگشت
        </Button>
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatView activeId={conversationId} />
      </div>
    </div>
  );
};

export default AdminConversationChat;
