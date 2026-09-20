"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import Spinner from "st/components/Spinner";
import { cn } from "st/utils/utils";

interface LoadingOverlayProps {
  /** When true, overlay is visible and blocks interaction */
  isLoading: boolean;
  /** Optional text under the spinner */
  message?: string;
  /**
   * `true` (default): covers the whole viewport via portal.
   * `false`: covers the nearest `relative` / positioned parent.
   */
  fullScreen?: boolean;
  className?: string;
  spinnerSize?: number;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  isLoading,
  message,
  fullScreen = true,
  className,
  spinnerSize = 48,
}) => {
  useEffect(() => {
    if (!fullScreen || !isLoading) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [fullScreen, isLoading]);

  if (!isLoading) return null;

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        "gap-16x z-200 flex flex-col items-center justify-center",
        "bg-black/60 backdrop-blur-[2px]",
        fullScreen ? "fixed inset-0" : "absolute inset-0",
        className,
      )}
    >
      <Spinner size={spinnerSize} className="[&_.spinner-line]:fill-white!" />
      {message ? (
        <p className="body-md text-white/90">{message}</p>
      ) : (
        <span className="sr-only">در حال بارگذاری</span>
      )}
    </div>
  );

  if (fullScreen && typeof document !== "undefined") {
    return createPortal(content, document.body);
  }

  return content;
};

export default LoadingOverlay;
