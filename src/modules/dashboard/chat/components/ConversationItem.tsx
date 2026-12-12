"use client";
import { cn, toJalali } from "st/utils/utils";
import type { Conversation } from "../types/chat";
import { splitFullName } from "st/utils/parser";
import Button from "st/components/Button";
import { IconPin } from "icons";
import { useApiMutation } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";
import Badge from "st/components/Badge";

export interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: (id: string) => void;
}

const ConversationItem = ({
  conversation,
  isActive,
  onSelect,
}: ConversationItemProps) => {
  const { fname, lname } = splitFullName(conversation.displayName);
  const initials = [fname?.[0], lname?.[0]].filter(Boolean).join(".");

  const { mutate: pinUnpinConversation } = useApiMutation<any>({
    url: SendApi.pinUnpinConversation(conversation.id, conversation.isPinned),
    invalidateQueries: [GetApi.conversations.key],
  });
  const handlePin = () => {
    pinUnpinConversation({
      id: conversation.id,
      isPin: !conversation.isPinned,
    });
  };
  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={isActive ? "true" : undefined}
      onClick={() => onSelect(conversation.id)}
      className={cn(
        "gap-8x p-16x bg-surface-defaultWhite border-border-default flex cursor-pointer flex-col border-b",
        isActive &&
          "bg-surface-brandSubtle border-border-brand border-s-3 border-b-2",
      )}
    >
      <div className="gap-8x flex h-7 flex-row items-center">
        <div className="p-4x bg-surface-brandMuted flex w-7 shrink-0 items-center justify-center rounded-full shadow-xs">
          <p className="body-xs text-font-brand">{initials}</p>
        </div>
        <div className="flex min-w-0 flex-1 flex-row items-center justify-between">
          <h6 className="heading-b6 text-font-default min-w-0 truncate">
            {conversation.displayName}
          </h6>
          <div className="gap-8x flex shrink-0 flex-row items-center">
            <p className="body-xs text-font-neutral">
              {conversation.lastMessageAt
                ? toJalali(conversation.lastMessageAt, true, false, true)
                : "---"}
            </p>
            <Button
              color="ghost"
              size="sm"
              variant="outlined"
              iconOnly
              aria-label={
                conversation.isPinned ? "برداشتن پین" : "پین کردن گفتگو"
              }
              aria-pressed={conversation.isPinned}
              className={cn(
                "h-7 w-7",
                conversation.isPinned &&
                  "bg-surface-brandMuted text-font-brand",
              )}
              icon={<IconPin width={18} height={18} />}
              onPress={handlePin}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-row items-center justify-between">
        <p className="body-base text-font-neutral line-clamp-1">
          {conversation.lastMessagePreview ?? "هنوز هیچ پیامی ارسال نشده است"}
        </p>
        {conversation.isUnread && !isActive && (
          <Badge
            color="primary"
            variant="outlined"
            size="sm"
            shape="rounded"
            className="flex h-5 w-5 items-center justify-center"
          >
            {conversation.unreadCount}
          </Badge>
        )}
      </div>
    </div>
  );
};

export default ConversationItem;
