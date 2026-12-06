"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IconClose, IconPaperclip, IconPlain } from "icons";
import Button from "st/components/Button";
import FileUploadProvider, {
  type UploadedFileAttachment,
} from "st/components/Form/FileUpload/FileUploadProvider";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatFileSize } from "st/utils/parser";
import type { Message } from "../../types/chat";

interface MessageInputProps {
  activeId: string;
  disabled: boolean;
  role?: "staff" | "customer";
  sendUrl?: string;
  invalidateQueries?: readonly (readonly unknown[])[];
  replyTo?: Message | null;
  onClearReply?: () => void;
}

const MessageInput = ({
  activeId,
  disabled,
  role = "staff",
  sendUrl,
  invalidateQueries,
  replyTo = null,
  onClearReply,
}: MessageInputProps) => {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<UploadedFileAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const inputWrapRef = useRef<HTMLDivElement>(null);

  const focusComposer = useCallback(
    (force = false) => {
      if (disabled) return;

      const active = document.activeElement;
      if (
        !force &&
        active instanceof HTMLElement &&
        inputWrapRef.current &&
        !inputWrapRef.current.contains(active) &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.isContentEditable)
      ) {
        return;
      }

      const field =
        inputWrapRef.current?.querySelector<HTMLTextAreaElement>("textarea");
      if (!field || field.disabled) return;
      field.focus({ preventScroll: true });
    },
    [disabled],
  );

  useEffect(() => {
    if (disabled) return;

    // RAC Button can restore focus after press; run past that tick.
    const timers = [
      window.setTimeout(() => focusComposer(true), 0),
      window.setTimeout(() => focusComposer(true), 32),
    ];

    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [activeId, disabled, focusComposer, replyTo]);

  const link =
    sendUrl ??
    (role === "staff"
      ? SendApi.sendMessage(activeId)
      : SendApi.customerSendMessage(activeId));
  const invalidQueries =
    invalidateQueries ??
    (role === "staff"
      ? [
          GetApi.conversationDetail.key(activeId),
          GetApi.conversations.key,
          GetApi.conversationFiles.key(activeId),
        ]
      : [GetApi.publicConversations.key(activeId)]);

  const { mutate: send, isPending } = useApiMutation({
    url: link,
    invalidateQueries: invalidQueries,
    onSuccess: () => {
      setText("");
      setAttachments([]);
      onClearReply?.();
      window.setTimeout(() => focusComposer(true), 0);
    },
    hasToast: false,
    hasSuccessToast: false,
  });

  const canSubmit =
    (Boolean(text.trim()) || attachments.length > 0) &&
    !isPending &&
    !isUploading;

  const submit = () => {
    if (!canSubmit) return;
    send({
      body: text.trim(),
      ...(attachments.length ? { attachments } : {}),
      ...(replyTo?.id ? { replyToMessageId: replyTo.id } : {}),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const removeAttachment = (key: string) => {
    setAttachments((prev) => prev.filter((file) => file.key !== key));
  };

  if (disabled) {
    return (
      <footer className="p-16x border-border-default bg-surface-defaultWhite shrink-0 border-t">
        <p className="body-base text-font-neutral text-center">
          این گفتگو خاتمه یافته است و امکان ارسال پیام وجود ندارد.
        </p>
      </footer>
    );
  }

  const replyPreview =
    replyTo?.body?.trim() ||
    (replyTo && replyTo.attachments.length > 0 ? "پیوست" : "");

  return (
    <footer className="p-16x gap-8x border-border-default bg-surface-defaultWhite flex shrink-0 flex-col border-t">
      {replyTo && (
        <div className="p-12x gap-8x border-border-brand bg-surface-brandSubtle rounded-8r flex items-start border-s-2">
          <div className="min-w-0 flex-1 text-start">
            <p className="body-base text-font-brand">
              پاسخ به {replyTo.authorName || "پیام"}
            </p>
            <p className="body-base text-font-default line-clamp-2">
              {replyPreview || "پیام"}
            </p>
          </div>
          <Button
            iconOnly
            color="ghost"
            size="sm"
            variant="outlined"
            aria-label="لغو پاسخ"
            className="px-4x!"
            onPress={() => onClearReply?.()}
            icon={<IconClose width={18} height={18} color="" />}
          />
        </div>
      )}

      {attachments.length > 0 && (
        <ul className="gap-8x flex flex-wrap">
          {attachments.map((file) => (
            <li
              key={file.key}
              className="p-8x gap-8x border-border-default rounded-8r flex max-w-full items-center border"
            >
              <span className="body-sm text-font-default truncate">
                {file.originalName}
              </span>
              <span dir="ltr" className="body-xs text-font-neutral shrink-0">
                {formatFileSize(file.size)}
              </span>
              <Button
                iconOnly
                color="ghost"
                size="sm"
                aria-label={`حذف ${file.originalName}`}
                onPress={() => removeAttachment(file.key)}
                icon={<IconClose width={16} height={16} />}
              />
            </li>
          ))}
        </ul>
      )}

      {/* FileTrigger نباید داخل TextField باشد؛ وگرنه value روی input[type=file] ست می‌شود و کرش می‌کند */}
      <div ref={inputWrapRef} className="gap-8x flex w-full items-end">
        <FileUploadProvider
          restType="ticket"
          slug="/upload/file"
          onSelect={(url, file) => {
            setAttachments((prev) => [
              ...prev,
              {
                key: file.key ?? "",
                url,
                originalName: file.originalName || file.name,
                mimeType: file.mimeType || file.type,
                size: Number(file.size) || 0,
              },
            ]);
          }}
        >
          {({ isUploading: uploading }) => (
            <AttachmentButton
              uploading={uploading}
              onUploadingChange={setIsUploading}
              isDisabled={isPending || uploading}
            />
          )}
        </FileUploadProvider>

        <TextInput
          value={text}
          onChange={(value) => setText(value ?? "")}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="متن پیام را وارد کنید"
          className="w-full"
          groupClassName="items-end"
          isDisabled={isPending}
          Left={
            <Button
              iconOnly
              color="primary"
              size="sm"
              aria-label="ارسال پیام"
              preventFocusOnPress
              onPress={submit}
              isPending={isPending}
              isDisabled={!canSubmit}
              icon={<IconPlain width={20} height={20} />}
            />
          }
        />
      </div>
      <p className="body-xs text-font-neutral">
        برای خط جدید Shift + Enter · برای ارسال Enter
      </p>
    </footer>
  );
};

const AttachmentButton = ({
  uploading,
  onUploadingChange,
  isDisabled,
}: {
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  isDisabled: boolean;
}) => {
  useLayoutEffect(() => {
    onUploadingChange(uploading);
  }, [uploading, onUploadingChange]);

  return (
    <Button
      iconOnly
      color="ghost"
      size="lg"
      className="h-full"
      aria-label="پیوست فایل"
      isPending={uploading}
      isDisabled={isDisabled}
      icon={<IconPaperclip width={20} height={20} />}
    />
  );
};

export default MessageInput;
