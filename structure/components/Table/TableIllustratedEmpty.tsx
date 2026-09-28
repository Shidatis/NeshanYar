"use client";

import { isValidElement, ReactNode } from "react";
import Image from "next/image";
import { cn } from "st/utils/utils";
import type { TableEmptyStateConfig } from "./types/Table.types";

export const DEFAULT_TABLE_EMPTY_ILLUSTRATION =
  "/images/empty-states/empty-pointing.svg";

interface ITableIllustratedEmptyProps extends TableEmptyStateConfig {
  className?: string;
}

function renderIllustration(illustration?: string | ReactNode) {
  if (illustration == null) {
    return (
      <Image
        src={DEFAULT_TABLE_EMPTY_ILLUSTRATION}
        alt=""
        width={143}
        height={250}
        className="h-[250px] w-[143px] shrink-0 object-contain"
        unoptimized
      />
    );
  }

  if (isValidElement(illustration)) return illustration;

  if (typeof illustration === "string") {
    return (
      <Image
        src={illustration}
        alt=""
        width={143}
        height={250}
        className="h-[250px] w-[143px] shrink-0 object-contain"
        unoptimized
      />
    );
  }

  return illustration;
}

/** Full-page empty state (no table shell) — Figma illustrated layout */
const TableIllustratedEmpty: React.FC<ITableIllustratedEmptyProps> = ({
  illustration,
  title,
  subtitle,
  description,
  className,
}) => {
  return (
    <div
      className={cn(
        "gap-24x animate-in fade-in flex w-full flex-col items-center justify-center duration-300 sm:flex-row",
        className,
      )}
    >
      {renderIllustration(illustration)}

      <div className="gap-16x text-font-default flex max-w-[700px] flex-col items-start text-start">
        <div className="gap-8x flex flex-col items-start">
          <p className="heading-b5 text-font-default">{title}</p>
          {subtitle ? (
            <p className="body-md text-font-default">{subtitle}</p>
          ) : null}
        </div>
        {description ? (
          <p className="body-base text-font-default w-full">{description}</p>
        ) : null}
      </div>
    </div>
  );
};

export default TableIllustratedEmpty;
