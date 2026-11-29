"use client";

import { ConversationInfoData } from "../types/chat";

export interface ChatHeaderProps {
  contactName: string;
  infoData: ConversationInfoData;
  onTogglePanel: () => void;
}
const ChatHeader = ({
  contactName,
  infoData,
  onTogglePanel,
}: ChatHeaderProps) => {
  return <div className="p-16x gap-8x flex flex-col border">g</div>;
};

export default ChatHeader;
