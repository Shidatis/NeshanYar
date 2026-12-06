"use client";

import Button from "st/components/Button";
import { IconPlain } from "icons";
import { formatDuration } from "../../utils/voice";
import { TrashIcon } from "./VoiceIcons";

interface VoiceRecorderBarProps {
  seconds: number;
  /** در حال گرفتن مجوز میکروفون */
  requesting?: boolean;
  /** در حال آپلود/ارسال */
  sending?: boolean;
  onCancel: () => void;
  onSend: () => void;
}

const VoiceRecorderBar = ({
  seconds,
  requesting = false,
  sending = false,
  onCancel,
  onSend,
}: VoiceRecorderBarProps) => (
  <div className="gap-8x border-border-default rounded-8r flex w-full items-center border px-3 py-2">
    <Button
      iconOnly
      color="ghost"
      size="sm"
      aria-label="حذف ویس"
      isDisabled={sending}
      onPress={onCancel}
      icon={<TrashIcon size={18} />}
    />
    <div
      className="gap-8x flex flex-1 items-center justify-center"
      role="status"
    >
      <span
        className={`size-2.5 rounded-full bg-red-500 ${requesting || sending ? "" : "animate-pulse"}`}
      />
      <span className="body-base text-font-default" dir="ltr">
        {requesting ? "…" : sending ? "در حال ارسال…" : formatDuration(seconds)}
      </span>
    </div>
    <Button
      iconOnly
      color="primary"
      size="sm"
      aria-label="ارسال ویس"
      isPending={sending}
      isDisabled={requesting || sending}
      onPress={onSend}
      icon={<IconPlain width={20} height={20} />}
    />
  </div>
);

export default VoiceRecorderBar;
