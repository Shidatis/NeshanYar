import { FileTrigger } from "react-aria-components";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import RForm from "st/components/Form/RForm";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import PlanLockCapture from "../subscription/PlanLockCapture";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconMicrophone, IconPaperclip, IconPlain } from "icons";
import Button from "st/components/Button";
import { api } from "st/lib/api";
import { GetApi, SendApi } from "st/constants/api";
import { maxBytes, type Attachment, type TranscribeResponse } from "./chat";

type Props = {
  methods: UseFormReturn<{ draft: string }>;
  files: Attachment[];
  setFiles: (a: Attachment[]) => void;
  busy: boolean;
  stop: () => void;
  send: (text: string) => void;
  allowed: () => boolean;
  locked: boolean;
  optionsUnavailable?: boolean;
  error: (s: string) => void;
};
const formats = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/csv",
];
function read(file: File): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({ name: file.name, url: String(reader.result) });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
export default function Composer({
  methods,
  files,
  setFiles,
  busy,
  stop,
  send,
  allowed,
  locked,
  optionsUnavailable,
  error,
}: Props) {
  const draft = useWatch({ control: methods.control, name: "draft" });
  const queryClient = useQueryClient();
  const recorder = useRef<MediaRecorder | null>(null);
  const [phase, setPhase] = useState<"idle" | "record" | "wait">("idle");
  const lifecycle = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    lifecycle.current = controller;
    return () => {
      controller.abort();
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  async function attach(list: FileList) {
    if (!allowed() || busy || phase !== "idle") return;
    const incoming = Array.from(list);
    if (
      incoming.some((f) => !formats.includes(f.type)) ||
      incoming.reduce((sum, f) => sum + f.size, 0) > maxBytes * 0.74
    )
      return error(
        "فایل معتبر PNG، JPG، WebP، PDF، TXT یا CSV با حجم کمتر انتخاب کن.",
      );
    setPhase("wait");
    try {
      setFiles([...files, ...(await Promise.all(incoming.map(read)))]);
    } catch {
      error("فایل خوانده نشد.");
    } finally {
      setPhase("idle");
    }
  }
  async function voice() {
    if (!allowed()) return;
    if (phase === "record") {
      setPhase("wait");
      recorder.current?.stop();
      return;
    }
    const signal = lifecycle.current!.signal;
    setPhase("wait");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (signal.aborted) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const mic = new MediaRecorder(stream);
      recorder.current = mic;
      const chunks: Blob[] = [];
      mic.ondataavailable = (e) => chunks.push(e.data);
      mic.onstop = async () => {
        mic.stream.getTracks().forEach((t) => t.stop());
        if (signal.aborted) return;
        setPhase("wait");
        try {
          const data = new FormData();
          data.set(
            "file",
            new Blob(chunks, { type: mic.mimeType }),
            mic.mimeType.includes("mp4") ? "voice.mp4" : "voice.webm",
          );
          const result = await api<TranscribeResponse>(
            SendApi.transcribeAssistant,
            {
              method: "POST",
              body: data,
              signal,
            },
          );
          void queryClient.invalidateQueries({
            queryKey: GetApi.assistantQuota.key,
          });
          const text = result.data?.text;
          if (!text?.trim()) throw Error();
          send([draft, text].filter(Boolean).join("\n"));
        } catch {
          if (!signal.aborted) error("صدا به متن تبدیل نشد. دوباره تلاش کن.");
        } finally {
          setPhase("idle");
        }
      };
      mic.start();
      setPhase("record");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      error("دسترسی به میکروفون را بررسی کن.");
      setPhase("idle");
    }
  }

  const unavailable = busy || phase !== "idle";
  function submit({ draft }: { draft: string }) {
    if (!unavailable && !optionsUnavailable) send(draft);
  }
  return (
    <RForm methods={methods} onSubmit={submit}>
      <div
        className="bg-surface-defaultWhite border-border-default p-12x rounded-24r gap-8x flex flex-col border shadow-sm"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void attach(e.dataTransfer.files);
        }}
      >
        {files.length > 0 && (
          <div className="gap-8x flex flex-wrap">
            {files.map((file, i) => (
              <Button
                key={i}
                variant="outlined"
                color="ghost"
                className="max-w-full [&_div]:min-w-0"
                isDisabled={unavailable}
                onPress={() => setFiles(files.filter((_, j) => i !== j))}
              >
                {file.url.startsWith("data:image/") && (
                  <Image
                    unoptimized
                    src={file.url}
                    alt=""
                    width={44}
                    height={44}
                    className="size-8 object-contain"
                  />
                )}
                <span className="truncate">{file.name}</span> ×
              </Button>
            ))}
          </div>
        )}
        <PlanLockCapture locked={locked} feature="aiModel">
          <RField
            Component={TextInput}
            name="draft"
            rows={2}
            dir="rtl"
            aria-label="پیام"
            placeholder="هر چیزی می‌خوای بپرس…"
            isDisabled={locked || unavailable}
            groupClassName="border-0 shadow-none focus-within:shadow-none [&_textarea]:text-right [&_textarea]:[field-sizing:content] [&_textarea]:min-h-[54px] [&_textarea]:max-h-[22vh]"
            onPaste={(e: React.ClipboardEvent<HTMLTextAreaElement>) => {
              if (e.clipboardData.files.length) {
                e.preventDefault();
                void attach(e.clipboardData.files);
              }
            }}
            onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void methods.handleSubmit(submit)();
              }
            }}
          />
        </PlanLockCapture>
        <div className="gap-8x flex items-center">
          <PlanLockCapture locked={locked} feature="aiModel">
            <FileTrigger
              acceptedFileTypes={formats}
              allowsMultiple
              onSelect={(list) => {
                if (list) void attach(list);
              }}
            >
              <Button
                color="ghost"
                variant="outlined"
                iconOnly
                aria-label="افزودن فایل و تصویر"
                title="افزودن فایل و تصویر"
                isDisabled={locked || unavailable}
                icon={<IconPaperclip width={21} height={21} />}
              />
            </FileTrigger>
          </PlanLockCapture>
          <span className="body-xs flex-1" role="status">
            {phase === "record"
              ? "در حال ضبط…"
              : phase === "wait"
                ? "در حال پردازش…"
                : ""}
          </span>
          <Button
            variant="outlined"
            color={phase === "record" ? "error" : "ghost"}
            planLocked={locked}
            planFeature="aiModel"
            aria-label={phase === "record" ? "پایان ضبط و ارسال" : "ضبط صدا"}
            isDisabled={
              busy ||
              phase === "wait" ||
              (optionsUnavailable && phase !== "record")
            }
            onPress={() => void voice()}
            icon={
              phase !== "record" ? (
                <IconMicrophone width={24} height={24} color="" />
              ) : undefined
            }
          >
            {phase === "record" ? "پایان ضبط و ارسال" : null}
          </Button>
          {busy ? (
            <Button variant="outlined" color="ghost" onPress={stop}>
              توقف
            </Button>
          ) : (
            <Button
              type="submit"
              variant="outlined"
              aria-label="ارسال"
              planLocked={locked}
              planFeature="aiModel"
              isDisabled={
                optionsUnavailable ||
                unavailable ||
                (!draft.trim() && !files.length)
              }
              icon={<IconPlain width={19} height={19} />}
            />
          )}
        </div>
      </div>
    </RForm>
  );
}
