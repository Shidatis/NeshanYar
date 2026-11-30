"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { IconClose, IconPaperclip, IconPlain } from "icons";
import Button from "st/components/Button";
import FileUploadProvider, {
  type UploadedFileAttachment,
} from "st/components/Form/FileUpload/FileUploadProvider";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatFileSize } from "st/utils/parser";

interface MessageInputProps {
  activeId: string;
  disabled: boolean;
  role?: "staff" | "customer";
}

const MessageInput = ({
  activeId,
  disabled,
  role = "staff",
}: MessageInputProps) => {
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<UploadedFileAttachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileTriggerRef = useRef<HTMLButtonElement>(null);

  const link =
    role === "staff"
      ? SendApi.sendMessage(activeId)
      : SendApi.customerSendMessage(activeId);
  const invalidQueries =
    role === "staff"
      ? [
          GetApi.conversationDetail.key(activeId),
          GetApi.conversations.key,
          GetApi.conversationFiles.key(activeId),
        ]
      : [GetApi.publicConversations.key(activeId)];

  const { mutate: send, isPending } = useApiMutation({
    url: link,
    invalidateQueries: invalidQueries,
    onSuccess: () => {
      setText("");
      setAttachments([]);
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

  return (
    <footer className="p-16x gap-8x border-border-default bg-surface-defaultWhite flex shrink-0 flex-col border-t">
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
      <div className="sr-only" aria-hidden>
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
            <UploadTrigger
              ref={fileTriggerRef}
              uploading={uploading}
              onUploadingChange={setIsUploading}
            />
          )}
        </FileUploadProvider>
      </div>

      <TextInput
        value={text}
        onChange={(value) => setText(value ?? "")}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder="متن پیام را وارد کنید"
        className="w-full"
        groupClassName="items-end"
        isDisabled={isPending}
        Right={
          <Button
            iconOnly
            color="ghost"
            size="sm"
            aria-label="پیوست فایل"
            isPending={isUploading}
            isDisabled={isPending || isUploading}
            onPress={() => fileTriggerRef.current?.click()}
            icon={<IconPaperclip width={20} height={20} />}
          />
        }
        Left={
          <Button
            iconOnly
            color="primary"
            size="sm"
            aria-label="ارسال پیام"
            onPress={submit}
            isPending={isPending}
            isDisabled={!canSubmit}
            icon={<IconPlain width={20} height={20} />}
          />
        }
      />
      <p className="body-xs text-font-neutral">
        برای خط جدید Shift + Enter · برای ارسال Enter
      </p>
    </footer>
  );
};

const UploadTrigger = ({
  ref,
  uploading,
  onUploadingChange,
}: {
  ref: React.Ref<HTMLButtonElement>;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
}) => {
  useLayoutEffect(() => {
    onUploadingChange(uploading);
  }, [uploading, onUploadingChange]);

  return <button ref={ref} type="button" tabIndex={-1} />;
};

export default MessageInput;
