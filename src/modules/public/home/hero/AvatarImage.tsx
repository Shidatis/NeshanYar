"use client";

import type { SyntheticEvent } from "react";
import Image from "next/image";

function markPending(img: HTMLImageElement | null) {
  if (img && !img.complete) {
    img.dataset.pending = "";
  }
}

function revealImage(event: SyntheticEvent<HTMLImageElement>) {
  delete event.currentTarget.dataset.pending;
}

export default function AvatarImage({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      ref={markPending}
      onLoad={revealImage}
      onError={revealImage}
      className="size-full object-cover transition-opacity duration-300 data-pending:opacity-0 motion-reduce:transition-none"
    />
  );
}
