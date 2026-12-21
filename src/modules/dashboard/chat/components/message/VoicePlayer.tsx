"use client";

import { useEffect, useRef, useState } from "react";
import Button from "st/components/Button";
import type { MessageAttachment } from "../../types/chat";
import { formatDuration } from "../../utils/voice";
import { IconPause, IconPlay } from "icons";

const SPEEDS = [1, 1.5, 2] as const;

/** هم‌زمان فقط یک ویس پخش شود. */
let activeAudio: HTMLAudioElement | null = null;

const VoicePlayer = ({ attachment }: { attachment: MessageAttachment }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fixingDuration = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(attachment.duration ?? 0);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(
    () => () => {
      const audio = audioRef.current;
      if (audio && activeAudio === audio) activeAudio = null;
    },
    [],
  );

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (activeAudio && activeAudio !== audio) activeAudio.pause();
      activeAudio = audio;
      try {
        await audio.play();
      } catch {
        setFailed(true);
      }
    } else {
      audio.pause();
    }
  };

  // webm ضبط‌شده با MediaRecorder اغلب duration=Infinity دارد؛ با پرش به انتها اصلاح می‌شود.
  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (Number.isFinite(audio.duration)) {
      setDuration(audio.duration);
    } else if (!attachment.duration) {
      fixingDuration.current = true;
      audio.currentTime = 1e101;
    }
  };

  const handleDurationChange = () => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    setDuration(audio.duration);
    if (fixingDuration.current) {
      fixingDuration.current = false;
      audio.currentTime = 0;
    }
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrent(value);
  };

  const cycleSpeed = () => {
    const next = (speedIndex + 1) % SPEEDS.length;
    setSpeedIndex(next);
    if (audioRef.current) audioRef.current.playbackRate = SPEEDS[next];
  };

  return (
    <div
      dir="ltr"
      className="gap-8x border-border-default bg-surface-defaultWhite rounded-8r flex min-w-56 items-center border p-3"
    >
      <audio
        ref={audioRef}
        src={attachment.url}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={handleDurationChange}
        onTimeUpdate={() => {
          if (!fixingDuration.current)
            setCurrent(audioRef.current?.currentTime ?? 0);
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrent(0);
          if (activeAudio === audioRef.current) activeAudio = null;
        }}
        onError={() => setFailed(true)}
      />
      <Button
        iconOnly
        color="primary"
        size="sm"
        shape="rounded"
        aria-label={playing ? "توقف ویس" : "پخش ویس"}
        isDisabled={failed}
        onPress={toggle}
        icon={
          playing ? (
            <IconPause width={18} height={18} />
          ) : (
            <IconPlay width={18} height={18} />
          )
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(current, duration || 0)}
          disabled={failed || !duration}
          aria-label="موقعیت پخش"
          onChange={(e) => handleSeek(Number(e.target.value))}
          className="text-font-brand h-1 w-full cursor-pointer accent-current"
        />
        <span className="body-xs text-font-neutral mt-1">
          {failed
            ? "پخش ویس ممکن نیست"
            : `${formatDuration(playing || current > 0 ? current : duration)} / ${formatDuration(duration)}`}
        </span>
      </div>
      <button
        type="button"
        onClick={cycleSpeed}
        aria-label="سرعت پخش"
        className="body-xs text-font-neutral border-border-default rounded-8r shrink-0 border px-2 py-1"
      >
        {SPEEDS[speedIndex]}x
      </button>
    </div>
  );
};

export default VoicePlayer;
