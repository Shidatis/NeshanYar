"use client";

import { splitFullName } from "st/utils/parser";
import { SearchBar } from "st/components/Table";
import ConversationInfo from "../actions/conversationInfo/ConversationInfo";
import CopyInviteLinkModal from "../actions/copyInviteLink/CopyInviteLinkModal";

export interface ChatHeaderProps {
  contactName: string;
  inviteLink?: string;
  messageSearch: string;
  onMessageSearchChange: (value?: string) => void;
  onTogglePanel?: () => void;
}

const ChatHeader = ({
  contactName,
  inviteLink,
  messageSearch,
  onMessageSearchChange,
  onTogglePanel,
}: ChatHeaderProps) => {
  const { fname, lname } = splitFullName(contactName);
  const initials = [fname?.[0], lname?.[0]].filter(Boolean).join(".");
  return (
    <div className="p-16x gap-8x border-border-subtle flex flex-col border-y lg:flex-row lg:items-center lg:justify-between">
      <div className="gap-8x flex flex-row items-center">
        <div className="p-4x bg-surface-brandMuted flex w-7 shrink-0 items-center justify-center rounded-full shadow-xs">
          <p className="body-xs text-font-brand">{initials}</p>
        </div>
        <h6 className="heading-b6 text-font-default">{contactName}</h6>
      </div>
      <div className="gap-8x flex flex-row items-center justify-between">
        <SearchBar
          placeholder="جستجو از بین پیام‌های گفتگو"
          search={messageSearch}
          onSearchChange={onMessageSearchChange}
        />
        {inviteLink && (
          <CopyInviteLinkModal
            className="hidden w-fit lg:block"
            inviteLink={inviteLink}
          />
        )}
        <ConversationInfo onTogglePanel={onTogglePanel} />
      </div>
      {inviteLink && (
        <CopyInviteLinkModal
          className="w-full lg:hidden"
          inviteLink={inviteLink}
        />
      )}
    </div>
  );
};

export default ChatHeader;
