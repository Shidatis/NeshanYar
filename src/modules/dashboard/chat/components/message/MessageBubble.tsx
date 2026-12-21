"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconLike, IconReply } from "icons";
import { splitFullName } from "st/utils/parser";
import { useUserStore } from "st/store/user";
import { cn, toJalali } from "st/utils/utils";
import Button from "st/components/Button";
import type { AuthorSide, Message } from "../../types/chat";
import { splitForHighlight } from "../../utils/messageSearch";
import AttachmentItem from "./AttachmentItem";
import VoicePlayer from "./VoicePlayer";
import { attachmentsPreviewLabel, isVoiceAttachment } from "../../utils/voice";

export interface MessageBubbleProps {
  message: Message;
  replyTo?: Message["replyTo"];
  isOwn: boolean;
  search?: string;
  viewerSide?: AuthorSide;
  isLiked?: boolean;
  likeCount?: number;
  onReply?: (message: Message) => void;
  onToggleLike?: (messageId: string) => void;
}

const LONG_PRESS_MS = 480;
const LONG_PRESS_MOVE_PX = 10;

const HighlightedText = ({
  text,
  search,
}: {
  text: string;
  search?: string;
}) => {
  if (!search?.trim()) return <>{text}</>;
  return (
    <>
      {splitForHighlight(text, search).map((part, index) =>
        part.match ? (
          <mark
            key={`${part.text}-${index}`}
            className="bg-surface-brandMuted text-font-default rounded-sm"
          >
            {part.text}
          </mark>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </>
  );
};

const AuthorInitials = ({ name }: { name: string }) => {
  const safeName = String(name ?? "").trim();
  const { fname, lname } = splitFullName(safeName);
  const initials =
    [fname?.[0], lname?.[0]].filter(Boolean).join(".") || safeName[0] || "?";
  return (
    <div className="bg-surface-brandMuted flex size-7 shrink-0 items-center justify-center rounded-full shadow-xs">
      <p className="body-xs text-font-brand">{initials}</p>
    </div>
  );
};

const OwnAuthorAvatar = ({
  name,
  authorId,
}: {
  name: string;
  authorId: string;
}) => {
  const user = useUserStore((state) => state.user);
  const authorUser = authorId && user?.id === authorId ? user : null;
  const userAvatar = authorUser?.avatarUrl;
  if (userAvatar) {
    return (
      <Image
        src={userAvatar}
        alt={name || authorUser?.fullName || "avatar"}
        width={28}
        height={28}
        className="size-7 shrink-0 rounded-full object-cover"
      />
    );
  }
  return <AuthorInitials name={name || authorUser?.fullName || ""} />;
};

function MessageBubble({
  message,
  replyTo,
  isOwn,
  search,
  viewerSide = "staff",
  isLiked = false,
  likeCount = 0,
  onReply,
  onToggleLike,
}: MessageBubbleProps) {
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);
  const longPressTimer = useRef<number | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const didLongPress = useRef(false);

  const authorName = message.authorName;
  const author =
    isOwn && viewerSide !== "customer" ? (
      <OwnAuthorAvatar name={authorName} authorId={message.authorId} />
    ) : (
      <AuthorInitials name={authorName} />
    );
  const preview =
    message.body?.trim() ||
    attachmentsPreviewLabel(message.attachments) ||
    "پیام";

  const clearLongPress = () => {
    if (longPressTimer.current != null) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    pointerStart.current = null;
  };

  useEffect(() => () => clearLongPress(), []);

  useEffect(() => {
    if (!mobileActionsOpen) return;
    const close = () => setMobileActionsOpen(false);
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [mobileActionsOpen]);

  const handlePointerDown = (event: React.PointerEvent) => {
    if (!onReply && !onToggleLike) return;
    if (event.pointerType === "mouse") return;
    didLongPress.current = false;
    clearLongPress();
    pointerStart.current = { x: event.clientX, y: event.clientY };
    longPressTimer.current = window.setTimeout(() => {
      didLongPress.current = true;
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(12);
      }
      setMobileActionsOpen(true);
      longPressTimer.current = null;
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    if (!pointerStart.current || longPressTimer.current == null) return;
    const dx = Math.abs(event.clientX - pointerStart.current.x);
    const dy = Math.abs(event.clientY - pointerStart.current.y);
    if (dx > LONG_PRESS_MOVE_PX || dy > LONG_PRESS_MOVE_PX) clearLongPress();
  };

  const handlePointerEnd = () => {
    clearLongPress();
  };

  const actionButtons = (
    <>
      {onReply && (
        <Button
          iconOnly
          size="sm"
          color="ghost"
          shape="rounded"
          aria-label={`پاسخ به ${preview}`}
          className="border-border-subtle bg-surface-defaultWhite shadow-xs"
          icon={<IconReply width={16} height={16} />}
          onPress={() => {
            onReply(message);
            setMobileActionsOpen(false);
          }}
        />
      )}
      {onToggleLike && (
        <Button
          iconOnly
          size="sm"
          color="ghost"
          shape="rounded"
          aria-label={isLiked ? "برداشتن پسند" : "پسندیدن پیام"}
          aria-pressed={isLiked}
          className={cn(
            "border-border-subtle bg-surface-defaultWhite shadow-xs",
            isLiked && "text-font-accent bg-surface-accentSubtle",
          )}
          icon={<IconLike width={16} height={16} color="" />}
          onPress={() => {
            onToggleLike(message.id);
            setMobileActionsOpen(false);
          }}
        />
      )}
    </>
  );

  return (
    <div
      className={cn(
        "group gap-8x flex w-fit max-w-[85%] items-end md:max-w-[70%]",
        isOwn ? "self-start" : "self-end",
      )}
    >
      {isOwn && author}
      <div className="relative min-w-0 flex-1">
        <div
          role="presentation"
          className={cn(
            "p-16x gap-12x rounded-16r flex touch-manipulation flex-col border select-none md:select-text",
            isOwn
              ? "bg-surface-defaultWhite border-border-default"
              : "bg-surface-brandSubtle border-border-brandSubtle",
            mobileActionsOpen && "ring-border-brand ring-2",
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onContextMenu={(event) => {
            if (onReply || onToggleLike) event.preventDefault();
          }}
          onClick={(event) => {
            if (didLongPress.current) {
              event.preventDefault();
              event.stopPropagation();
              didLongPress.current = false;
            }
          }}
        >
          {(replyTo || message.replyToMessageId) && (
            <div className="ps-12x border-border-brand flex min-w-0 flex-col border-s-2">
              <p className="body-xs text-font-brand">
                پاسخ به {replyTo?.authorName || "پیام"}
              </p>
              <p className="body-base text-font-neutral line-clamp-2 wrap-break-word whitespace-pre-wrap">
                {replyTo?.bodyPreview?.trim() || "پیام"}
              </p>
            </div>
          )}
          {message.attachments.length > 0 && (
            <div className="gap-8x flex flex-col">
              {message.attachments.map((a) =>
                isVoiceAttachment(a) ? (
                  <VoicePlayer key={a.id} attachment={a} />
                ) : (
                  <AttachmentItem key={a.id} attachment={a} search={search} />
                ),
              )}
            </div>
          )}
          {message.body && (
            <p className="body-base text-font-default wrap-break-word whitespace-pre-wrap">
              <HighlightedText text={message.body} search={search} />
            </p>
          )}
          <div className="gap-8x flex items-center justify-between">
            <p className="body-xs text-font-neutral">
              {toJalali(message.createdAt, true, false, true)}
            </p>
            {likeCount > 0 && (
              <span className="gap-4x text-font-accent flex items-center">
                <IconLike width={14} height={14} color="" />
                <span className="caption-md">{likeCount}</span>
              </span>
            )}
          </div>
        </div>

        {/* دسکتاپ: زیر پیام با هاور */}
        <div
          className={cn(
            "gap-4x -mt-8x pointer-events-none absolute top-full z-10 hidden items-center opacity-0 transition-opacity md:flex",
            "group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100",
            isOwn ? "start-0" : "end-0",
          )}
        >
          {actionButtons}
        </div>

        {/* موبایل: بعد از long-press */}
        {mobileActionsOpen && (
          <div
            className={cn(
              "gap-4x mt-8x flex items-center md:hidden",
              isOwn ? "justify-start" : "justify-end",
            )}
            onPointerDown={(event) => event.stopPropagation()}
          >
            {actionButtons}
          </div>
        )}
      </div>
      {!isOwn && author}
    </div>
  );
}
export default MessageBubble;
