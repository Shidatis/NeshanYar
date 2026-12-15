"use client";

import Image from "next/image";
import { cn } from "st/utils/utils";
import { isAparatUrl } from "./aparat";

type MediaThumbProps = {
  src: string;
  alt: string;
  thumbnailSrc?: string | null;
  mediaType?: "image" | "video";
  className?: string;
  imgClassName?: string;
  sizes?: string;
};

const MediaThumb = ({
  src,
  alt,
  thumbnailSrc,
  mediaType = "image",
  className,
  imgClassName,
  sizes = "360px",
}: MediaThumbProps) => {
  const poster = thumbnailSrc?.trim() || null;
  const aparat = mediaType === "video" && isAparatUrl(src);

  if (poster) {
    return (
      <div className={cn("absolute inset-0 overflow-hidden", className)}>
        <Image
          src={poster}
          alt={alt}
          fill
          sizes={sizes}
          className={cn("object-cover", imgClassName)}
          unoptimized
        />
      </div>
    );
  }

  if (aparat) {
    return (
      <div
        className={cn("bg-surface-subtle absolute inset-0", className)}
        aria-label={alt}
      />
    );
  }

  if (mediaType === "video") {
    return (
      <video
        src={src}
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          imgClassName,
          className,
        )}
        muted
        playsInline
        preload="metadata"
        aria-label={alt}
      />
    );
  }

  return (
    <div className={cn("absolute inset-0 overflow-hidden", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={cn("object-cover", imgClassName)}
        unoptimized
      />
    </div>
  );
};

export default MediaThumb;
