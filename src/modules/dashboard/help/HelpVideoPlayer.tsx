"use client";

import { aparatEmbedUrlFromPageUrl } from "@/modules/admin/media/aparat";
import MediaThumb from "@/modules/admin/media/MediaThumb";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  IconAltArrowLeft,
  IconAltArrowUp,
  IconFullScreen,
  IconPlay,
  IconRewind15SecondsBack,
  IconRewind15SecondsForward,
} from "icons";
import { cn } from "st/utils/utils";
import type { HelpTutorial } from "./help.types";

type HelpVideoPlayerProps = {
  tutorial: HelpTutorial;
  playlist: HelpTutorial[];
  onSelectTutorial: (tutorial: HelpTutorial) => void;
  className?: string;
};

const CONTROLS_IDLE_MS = 1000;

const parseDurationSeconds = (duration: string) => {
  const [minutes = "0", seconds = "0"] = duration.split(":");
  return Number(minutes) * 60 + Number(seconds);
};

const formatSeconds = (totalSeconds: number) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const PlayTriangle = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden
    fill="currentColor"
  >
    <path d="M8.5 5.5v13l11-6.5-11-6.5Z" />
  </svg>
);

const SkipPreviousIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
  >
    <path d="M5 5v14" strokeLinecap="round" />
    <path d="M19 5.5v13L8 12l11-6.5Z" fill="currentColor" stroke="none" />
  </svg>
);

const SkipNextIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
  >
    <path d="M19 5v14" strokeLinecap="round" />
    <path d="M5 5.5v13L16 12 5 5.5Z" fill="currentColor" stroke="none" />
  </svg>
);

const PlaylistItem = ({
  item,
  active,
  onSelect,
}: {
  item: HelpTutorial;
  active: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={cn(
      "gap-8x rounded-12r p-8x flex w-full items-center text-start transition-colors",
      active
        ? "bg-surface-brandSubtle"
        : "bg-surface-default hover:bg-surface-brandSubtle/70",
    )}
  >
    <div className="rounded-8r relative h-[60px] w-[52px] shrink-0 overflow-hidden">
      <MediaThumb
        src={item.imageSrc}
        alt={item.imageAlt}
        thumbnailSrc={item.thumbnailUrl}
        mediaType="video"
        sizes="52px"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
        <IconPlay className="text-font-inverse" width={16} height={16} />
      </div>
    </div>
    <div className="gap-8x flex min-w-0 flex-1 flex-col items-start justify-center text-start">
      <p className="heading-b6 text-font-default line-clamp-2 w-full">
        {item.title}
      </p>
      <p className="body-base text-font-neutral gap-8x flex items-center whitespace-nowrap">
        {item.duration ? (
          <>
            <span>{item.duration}</span>
            <span aria-hidden>-</span>
          </>
        ) : null}
        <span>{item.categoryLabel}</span>
      </p>
    </div>
  </button>
);

const PlaylistAside = ({
  tutorial,
  playlist,
  onSelectTutorial,
}: {
  tutorial: HelpTutorial;
  playlist: HelpTutorial[];
  onSelectTutorial: (tutorial: HelpTutorial) => void;
}) => {
  const [playlistOpen, setPlaylistOpen] = useState(true);

  return (
    <aside
      className={cn(
        "relative order-2 w-full shrink-0 lg:order-1 lg:self-stretch",
        playlistOpen ? "lg:w-[300px]" : "lg:w-14",
      )}
    >
      <div
        className={cn(
          "bg-surface-defaultWhite rounded-16r px-8x pt-16x pb-8x flex h-full w-full flex-col overflow-hidden transition-[width,gap] duration-300 ease-in-out lg:absolute lg:inset-0",
          playlistOpen
            ? "gap-16x"
            : "gap-0 lg:items-center lg:px-4x",
        )}
      >
      <div
        className={cn(
          "gap-16x flex w-full items-center",
          !playlistOpen && "lg:justify-center",
        )}
      >
        <p
          className={cn(
            "heading-b6 text-font-default flex-1 text-start",
            !playlistOpen && "lg:hidden",
          )}
        >
          سایر آموزش‌ها
        </p>
        <button
          type="button"
          aria-label={
            playlistOpen
              ? "جمع کردن سایر آموزش‌ها"
              : "باز کردن سایر آموزش‌ها"
          }
          aria-expanded={playlistOpen}
          onClick={() => setPlaylistOpen((open) => !open)}
          className="text-font-default shrink-0"
        >
          <IconAltArrowUp
            width={24}
            height={24}
            className={cn(
              "transition-transform duration-300 lg:hidden cursor-pointer",
              playlistOpen && "rotate-180",
            )}
          />
          <IconAltArrowLeft
            width={24}
            height={24}
            className={cn(
              "hidden transition-transform duration-300 lg:block cursor-pointer",
              playlistOpen && "rotate-180",
            )}
          />
        </button>
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-in-out lg:hidden",
          playlistOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="gap-8x flex max-h-[320px] flex-col overflow-y-auto">
            {playlist.map((item) => (
              <PlaylistItem
                key={item.id}
                item={item}
                active={item.id === tutorial.id}
                onSelect={() => onSelectTutorial(item)}
              />
            ))}
          </div>
        </div>
      </div>

      <div
        className={cn(
          "gap-8x hidden min-h-0 flex-1 flex-col overflow-y-auto lg:flex",
          !playlistOpen && "pointer-events-none w-0 opacity-0",
        )}
      >
        {playlist.map((item) => (
          <PlaylistItem
            key={item.id}
            item={item}
            active={item.id === tutorial.id}
            onSelect={() => onSelectTutorial(item)}
          />
        ))}
      </div>
      </div>
    </aside>
  );
};

const AparatEmbed = ({
  embedUrl,
  title,
}: {
  embedUrl: string;
  title: string;
}) => (
  <div className="rounded-16r relative order-1 aspect-video w-full min-w-0 flex-1 overflow-hidden bg-black lg:order-2 lg:self-start">
    <iframe
      key={embedUrl}
      src={embedUrl}
      title={title}
      className="absolute inset-0 block h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
    />
  </div>
);

const NativeHelpPlayer = ({
  tutorial,
  playlist,
  onSelectTutorial,
}: {
  tutorial: HelpTutorial;
  playlist: HelpTutorial[];
  onSelectTutorial: (tutorial: HelpTutorial) => void;
}) => {
  const playerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const hideControlsTimerRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const overChromeRef = useRef(false);
  const isSeekingRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);

  const durationSeconds = useMemo(
    () => parseDurationSeconds(tutorial.duration),
    [tutorial.duration],
  );
  const currentSeconds = Math.round(durationSeconds * progress);

  const currentIndex = playlist.findIndex((item) => item.id === tutorial.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < playlist.length - 1;

  const clearHideTimer = () => {
    if (hideControlsTimerRef.current != null) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
  };

  const scheduleHideControls = () => {
    clearHideTimer();
    if (!isPlayingRef.current || overChromeRef.current) return;
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (isPlayingRef.current && !overChromeRef.current) {
        setControlsVisible(false);
      }
    }, CONTROLS_IDLE_MS);
  };

  const revealControls = () => {
    setControlsVisible(true);
    scheduleHideControls();
  };

  const hideControls = () => {
    clearHideTimer();
    setControlsVisible(false);
  };

  const setPlaying = (playing: boolean) => {
    isPlayingRef.current = playing;
    setIsPlaying(playing);
    setControlsVisible(true);
    if (playing) scheduleHideControls();
    else clearHideTimer();
  };

  const onChromeEnter = () => {
    overChromeRef.current = true;
    clearHideTimer();
    setControlsVisible(true);
  };

  const onChromeLeave = () => {
    overChromeRef.current = false;
    scheduleHideControls();
  };

  useEffect(() => {
    isPlayingRef.current = false;
    overChromeRef.current = false;
    isSeekingRef.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsPlaying(false);
    setIsSeeking(false);
    setProgress(0);
    clearHideTimer();
    setControlsVisible(true);
  }, [tutorial.id]);

  useEffect(() => () => clearHideTimer(), []);

  useEffect(() => {
    if (!isPlaying || durationSeconds <= 0) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;

      if (!isSeekingRef.current) {
        setProgress((prev) => {
          const next = prev + delta / durationSeconds;
          if (next >= 1) {
            isPlayingRef.current = false;
            setIsPlaying(false);
            setControlsVisible(true);
            clearHideTimer();
            return 1;
          }
          return next;
        });
      }

      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isPlaying, durationSeconds]);

  const seekToRatio = (ratio: number) => {
    setProgress(Math.min(1, Math.max(0, ratio)));
  };

  const seekFromClientX = (clientX: number) => {
    const el = progressBarRef.current;
    if (!el || durationSeconds <= 0) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    seekToRatio((clientX - rect.left) / rect.width);
  };

  const seekBy = (deltaSeconds: number) => {
    if (durationSeconds <= 0) return;
    setProgress((prev) =>
      Math.min(1, Math.max(0, prev + deltaSeconds / durationSeconds)),
    );
    revealControls();
  };

  const onProgressPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.preventDefault();
    isSeekingRef.current = true;
    setIsSeeking(true);
    overChromeRef.current = true;
    clearHideTimer();
    setControlsVisible(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    seekFromClientX(event.clientX);
  };

  const onProgressPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    seekFromClientX(event.clientX);
  };

  const onProgressPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isSeekingRef.current) return;
    isSeekingRef.current = false;
    setIsSeeking(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    scheduleHideControls();
  };

  const goPrev = () => {
    if (!hasPrev) return;
    onSelectTutorial(playlist[currentIndex - 1]!);
  };

  const goNext = () => {
    if (!hasNext) return;
    onSelectTutorial(playlist[currentIndex + 1]!);
  };

  const toggleFullscreen = () => {
    const el = playerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    void el.requestFullscreen?.();
  };

  return (
    <div
      ref={playerRef}
      className={cn(
        "rounded-16r relative order-1 flex aspect-video w-full min-w-0 flex-1 flex-col overflow-hidden lg:order-2 lg:self-start",
        isPlaying && !controlsVisible && "cursor-none",
      )}
      onMouseMove={revealControls}
      onMouseLeave={() => {
        overChromeRef.current = false;
        if (isPlayingRef.current) hideControls();
        else setControlsVisible(true);
      }}
      onClick={() => setPlaying(!isPlayingRef.current)}
    >
      <MediaThumb
        src={tutorial.imageSrc}
        alt={tutorial.imageAlt}
        thumbnailSrc={tutorial.thumbnailUrl}
        mediaType="video"
        sizes="(max-width: 1024px) 100vw, 70vw"
      />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-black/40 transition-opacity duration-300",
          controlsVisible ? "opacity-100" : "opacity-0",
        )}
      />

      <div
        dir="ltr"
        className={cn(
          "p-16x relative z-10 flex flex-1 flex-col transition-opacity duration-300",
          controlsVisible
            ? "pointer-events-none opacity-100"
            : "pointer-events-none opacity-0",
        )}
      >
        <div className="flex flex-1 items-center justify-between">
          <button
            type="button"
            aria-label="آموزش قبلی"
            disabled={!hasPrev}
            onClick={(event) => {
              event.stopPropagation();
              goPrev();
            }}
            onMouseEnter={onChromeEnter}
            onMouseLeave={onChromeLeave}
            className={cn(
              "text-font-inverse disabled:opacity-40",
              controlsVisible && "pointer-events-auto",
            )}
          >
            <SkipPreviousIcon className="size-6" />
          </button>

          <div
            className={cn(
              "gap-20x flex items-center",
              controlsVisible && "pointer-events-auto",
            )}
            onMouseEnter={onChromeEnter}
            onMouseLeave={onChromeLeave}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="15 ثانیه عقب"
              onClick={() => seekBy(-15)}
              className="text-font-inverse"
            >
              <IconRewind15SecondsBack width={24} height={24} />
            </button>

            <button
              type="button"
              aria-label={isPlaying ? "توقف" : "پخش"}
              onClick={() => setPlaying(!isPlayingRef.current)}
              className="bg-primary-500 p-12x rounded-full text-white shadow-sm"
            >
              {isPlaying ? (
                <span className="flex size-6 items-center justify-center gap-1">
                  <span className="h-4 w-1 rounded-full bg-white" />
                  <span className="h-4 w-1 rounded-full bg-white" />
                </span>
              ) : (
                <PlayTriangle className="size-6" />
              )}
            </button>

            <button
              type="button"
              aria-label="15 ثانیه جلو"
              onClick={() => seekBy(15)}
              className="text-font-inverse"
            >
              <IconRewind15SecondsForward width={24} height={24} />
            </button>
          </div>

          <button
            type="button"
            aria-label="آموزش بعدی"
            disabled={!hasNext}
            onClick={(event) => {
              event.stopPropagation();
              goNext();
            }}
            onMouseEnter={onChromeEnter}
            onMouseLeave={onChromeLeave}
            className={cn(
              "text-font-inverse disabled:opacity-40",
              controlsVisible && "pointer-events-auto",
            )}
          >
            <SkipNextIcon className="size-6" />
          </button>
        </div>

        <div
          className={cn(
            "gap-8x flex flex-col",
            controlsVisible && "pointer-events-auto",
          )}
          onMouseEnter={onChromeEnter}
          onMouseLeave={onChromeLeave}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="gap-8x flex w-full items-center justify-between">
            {tutorial.duration ? (
              <p className="body-base text-font-inverse gap-8x flex whitespace-nowrap">
                <span>{formatSeconds(currentSeconds)}</span>
                <span aria-hidden>-</span>
                <span>{tutorial.duration}</span>
              </p>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="gap-8x text-font-inverse body-base flex items-center"
            >
              <span>تمام‌صفحه</span>
              <IconFullScreen className="text-font-inverse" />
            </button>
          </div>

          <div
            ref={progressBarRef}
            role="slider"
            tabIndex={0}
            aria-label="پیشرفت ویدیو"
            aria-valuemin={0}
            aria-valuemax={durationSeconds}
            aria-valuenow={currentSeconds}
            aria-valuetext={`${formatSeconds(currentSeconds)} از ${tutorial.duration}`}
            className={cn(
              "bg-surface-subtle group relative h-3 w-full cursor-pointer rounded-full",
              isSeeking && "h-3.5",
            )}
            onPointerDown={onProgressPointerDown}
            onPointerMove={onProgressPointerMove}
            onPointerUp={onProgressPointerUp}
            onPointerCancel={onProgressPointerUp}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                seekBy(5);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                seekBy(-5);
              } else if (event.key === "Home") {
                event.preventDefault();
                seekToRatio(0);
              } else if (event.key === "End") {
                event.preventDefault();
                seekToRatio(1);
              }
            }}
          >
            <div
              className={cn(
                "bg-surface-strong absolute inset-y-0 start-0 rounded-full",
                !isSeeking && "transition-[width] duration-100",
              )}
              style={{ width: `${progress * 100}%` }}
            />
            <span
              className={cn(
                "bg-font-inverse absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 shadow-sm transition-opacity group-hover:opacity-100",
                isSeeking && "opacity-100",
              )}
              style={{ left: `${progress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const HelpVideoPlayer = ({
  tutorial,
  playlist,
  onSelectTutorial,
  className,
}: HelpVideoPlayerProps) => {
  const embedUrl = aparatEmbedUrlFromPageUrl(tutorial.imageSrc);

  return (
    <div
      className={cn(
        "bg-surface-default gap-16x rounded-28r p-12x flex w-full flex-col lg:flex-row lg:items-stretch",
        className,
      )}
    >
      {embedUrl ? (
        <AparatEmbed embedUrl={embedUrl} title={tutorial.title} />
      ) : (
        <NativeHelpPlayer
          tutorial={tutorial}
          playlist={playlist}
          onSelectTutorial={onSelectTutorial}
        />
      )}

      <PlaylistAside
        tutorial={tutorial}
        playlist={playlist}
        onSelectTutorial={onSelectTutorial}
      />
    </div>
  );
};

export default HelpVideoPlayer;
