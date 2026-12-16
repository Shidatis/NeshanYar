import { useEffect, useRef, useState } from "react";
import { IconMicrophone } from "icons";
import Button from "st/components/Button";

interface Recognition {
  lang: string;
  continuous: boolean;
  onresult: (event: { resultIndex: number; results: SpeechRecognitionResultList }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const errors: Record<string, string> = {
  "not-allowed": "اجازه دسترسی به میکروفون را در تنظیمات مرورگر بررسی کنید.",
  "service-not-allowed": "مرورگر اجازه استفاده از تشخیص گفتار را نمی‌دهد.",
  "audio-capture": "میکروفون در دسترس نیست.",
  "no-speech": "صدایی تشخیص داده نشد. دوباره تلاش کنید.",
  "network": "اتصال به سرویس گفتار برقرار نشد. اینترنت را بررسی کنید.",
  "language-not-supported": "این مرورگر از گفتار فارسی پشتیبانی نمی‌کند.",
};

export default function VoiceInput({ onText }: { onText: (text: string) => void }) {
  const active = useRef<Recognition | null>(null);
  const [state, setState] = useState<"idle" | "listening" | "stopping">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => () => {
    const session = active.current;
    active.current = null;
    session?.abort();
  }, []);

  const browser = typeof window === "undefined" ? undefined : window as SpeechWindow;
  const Speech = browser?.SpeechRecognition ?? browser?.webkitSpeechRecognition;
  if (!Speech) {
    return <p className="body-base text-font-neutral">ورودی صوتی در این مرورگر در دسترس نیست. درخواست را تایپ کنید.</p>;
  }

  function toggle() {
    if (active.current) {
      setState("stopping");
      active.current.stop();
      return;
    }
    if (!Speech) return;
    setMessage("");
    const session = new Speech();
    session.lang = "fa-IR";
    session.continuous = true;
    active.current = session;
    let received = false;
    session.onresult = ({ resultIndex, results }) => {
      if (active.current !== session) return;
      for (let i = resultIndex; i < results.length; i++) {
        const text = results[i][0]?.transcript.trim();
        if (results[i].isFinal && text) {
          received = true;
          onText(text);
        }
      }
    };
    session.onerror = ({ error }) => {
      if (active.current !== session) return;
      active.current = null;
      setState("idle");
      setMessage(errors[error] ?? "تبدیل گفتار به متن انجام نشد. دوباره تلاش کنید.");
    };
    session.onend = () => {
      if (active.current !== session) return;
      active.current = null;
      setState("idle");
      if (!received) setMessage(errors["no-speech"]);
    };
    try {
      setState("listening");
      session.start();
    } catch {
      active.current = null;
      setState("idle");
      setMessage("شروع ورودی صوتی ممکن نشد. دسترسی میکروفون را بررسی کنید.");
    }
  }

  return (
    <div className="gap-8x flex flex-wrap items-center">
      <Button
        type="button"
        variant="outlined"
        color={state === "idle" ? "primary" : "error"}
        iconLeft={<IconMicrophone width={18} height={18} color="" />}
        isDisabled={state === "stopping"}
        onPress={toggle}
      >
        {state === "idle" ? "گفتار فارسی" : state === "listening" ? "توقف میکروفون" : "در حال تبدیل…"}
      </Button>
      <p className="body-base text-font-neutral min-w-40 flex-1" role="status">
        {message || (state === "listening" ? "در حال گوش دادن…" : "مرورگر ممکن است صدا را برای تبدیل به متن به سرویس خود بفرستد.")}
      </p>
    </div>
  );
}
