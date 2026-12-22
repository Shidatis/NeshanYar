"use client";
import Image from "next/image";
import { useLayoutEffect, useState } from "react";
import { useToast } from "st/hooks/useToast";
import { IconClose, IconMicrophone, IconPaperclip, IconPlain } from "icons";
import Button from "st/components/Button";
import FileUploadProvider, {
  type UploadedFileAttachment,
} from "st/components/Form/FileUpload/FileUploadProvider";
import TextInput from "st/components/Form/TextInput";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import { formatFileSize } from "st/utils/parser";
import type { Message } from "../../types/chat";
import {
  useVoiceRecorder,
  type VoiceRecorderError,
} from "../../hooks/useVoiceRecorder";
import { uploadVoiceFile } from "../../utils/uploadVoice";
import { attachmentsPreviewLabel, isImageAttachment } from "../../utils/voice";
import VoiceRecorderBar from "./VoiceRecorderBar";
import PlanLockCapture from "@/modules/dashboard/subscription/PlanLockCapture";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";

const VOICE_ERRORS: Record<VoiceRecorderError, string> = {
  unsupported:
    "مرورگر شما ضبط صدا را پشتیبانی نمی‌کند (یا صفحه روی HTTPS نیست).",
  denied: "دسترسی به میکروفون داده نشد. از تنظیمات مرورگر آن را فعال کنید.",
  "no-device": "میکروفونی پیدا نشد.",
  failed: "ضبط صدا شروع نشد. دوباره تلاش کنید.",
};

interface MessageInputProps {
  activeId: string;
  disabled: boolean;
  writeLocked?: boolean;
  role?: "staff" | "customer";
  sendUrl?: string;
  invalidateQueries?: readonly (readonly unknown[])[];
  replyTo?: Message | null;
  onClearReply?: () => void;
  initialText?: string;
  initialAttachments?: UploadedFileAttachment[];
}

const MessageInput = ({
  activeId,
  disabled,
  writeLocked = false,
  role = "staff",
  sendUrl,
  invalidateQueries,
  replyTo = null,
  onClearReply,
  initialText = "",
  initialAttachments = [],
}: MessageInputProps) => {
  const notifyPlanLock = useNotifyPlanLock();
  const [text, setText] = useState(initialText);
  const [attachments, setAttachments] =
    useState<UploadedFileAttachment[]>(initialAttachments);
  const [isUploading, setIsUploading] = useState(false);
  const [isSendingVoice, setIsSendingVoice] = useState(false);
  const { showToast } = useToast();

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
    },
    hasToast: false,
    hasSuccessToast: false,
  });

  const sendVoice = async () => {
    if (writeLocked) {
      notifyPlanLock?.("chat");
      return;
    }
    if (isSendingVoice) return;
    const recording = await recorder.stop();
    if (!recording) {
      showToast({ type: "error", content: "ویس خیلی کوتاه بود." });
      return;
    }
    setIsSendingVoice(true);
    try {
      const uploaded = await uploadVoiceFile(recording.file);
      const voice = { ...uploaded, duration: recording.duration };
      send({
        body: "",
        attachments: [voice],
        ...(replyTo?.id ? { replyToMessageId: replyTo.id } : {}),
      });
    } catch {
      showToast({
        type: "error",
        content: "ارسال ویس انجام نشد. دوباره تلاش کنید.",
      });
    } finally {
      setIsSendingVoice(false);
    }
  };

  const recorder = useVoiceRecorder({
    onMaxReached: () => void sendVoice(),
    onError: (code) =>
      showToast({ type: "error", content: VOICE_ERRORS[code] }),
  });
  const isVoiceMode = recorder.state !== "idle" || isSendingVoice;
  const showMic = !text.trim() && attachments.length === 0;

  const canSubmit =
    (Boolean(text.trim()) || attachments.length > 0) &&
    !isPending &&
    !isUploading;

  const submit = () => {
    if (writeLocked) {
      notifyPlanLock?.("chat");
      return;
    }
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
    replyTo?.replyTo?.bodyPreview.trim() ||
    attachmentsPreviewLabel(replyTo?.attachments ?? []);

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
          {attachments.map((file) => {
            const isImage = isImageAttachment(file);
            return (
              <li
                key={file.key}
                className="p-8x gap-8x border-border-default rounded-8r flex max-w-full items-center border"
              >
                {isImage ? (
                  <div className="rounded-6r relative size-10 shrink-0 overflow-hidden">
                    <Image
                      src={file.url}
                      alt={file.originalName}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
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
            );
          })}
        </ul>
      )}

      {/* FileTrigger نباید داخل TextField باشد؛ وگرنه value روی input[type=file] ست می‌شود و کرش می‌کند */}
      {isVoiceMode ? (
        <VoiceRecorderBar
          seconds={recorder.seconds}
          requesting={recorder.state === "requesting"}
          sending={isSendingVoice || isPending}
          onCancel={recorder.cancel}
          onSend={() => void sendVoice()}
        />
      ) : (
        <div className="gap-8x flex w-full items-end">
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
                planLocked={writeLocked}
                planFeature="chat"
              />
            )}
          </FileUploadProvider>

          <PlanLockCapture
            locked={writeLocked}
            feature="chat"
            className="w-full"
          >
            <TextInput
              value={text}
              onChange={(value) => setText(value ?? "")}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="متن پیام را وارد کنید"
              className="w-full"
              groupClassName="items-end"
              isDisabled={writeLocked || isPending}
              Left={
                showMic ? (
                  <Button
                    iconOnly
                    color="primary"
                    size="sm"
                    aria-label="ضبط ویس"
                    onPress={() => void recorder.start()}
                    planLocked={writeLocked}
                    planFeature="chat"
                    isDisabled={!writeLocked && isPending}
                    icon={<IconMicrophone width={20} height={20} color="" />}
                  />
                ) : (
                  <Button
                    iconOnly
                    color="primary"
                    size="sm"
                    aria-label="ارسال پیام"
                    onPress={submit}
                    isPending={isPending}
                    planLocked={writeLocked}
                    planFeature="chat"
                    isDisabled={!writeLocked && !canSubmit}
                    icon={<IconPlain width={20} height={20} />}
                  />
                )
              }
            />
          </PlanLockCapture>
        </div>
      )}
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
  planLocked,
  planFeature,
}: {
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  isDisabled: boolean;
  planLocked?: boolean;
  planFeature?: string;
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
      planLocked={planLocked}
      planFeature={planFeature}
      icon={<IconPaperclip width={20} height={20} />}
    />
  );
};

export default MessageInput;
