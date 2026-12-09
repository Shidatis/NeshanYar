"use client";

import { useId, useState, type ReactNode } from "react";
import { IconAltArrowDown, IconAltArrowUp } from "icons";

type Props = {
  title: string;
  width: number;
  children: ReactNode;
  headerExtra?: ReactNode;
};

export default function SketchCollapsiblePanel({
  title,
  width,
  children,
  headerExtra,
}: Props) {
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const ToggleIcon = open ? IconAltArrowUp : IconAltArrowDown;

  return (
    <aside
      dir="rtl"
      style={{ width: open ? width : 48 }}
      className="bg-surface-default border-border-subtle flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-x"
    >
      <div
        className={`bg-surface-inverse text-font-inverse flex shrink-0 items-center ${open ? "gap-8x px-16x" : "flex-col"}`}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          aria-label={`${open ? "بستن" : "باز کردن"} ${title}`}
          onClick={() => setOpen((value) => !value)}
          className={`heading-b6 flex cursor-pointer items-center gap-2 py-4 outline-offset-[-3px] focus-visible:outline-2 ${open ? "min-w-0 flex-1 text-start" : "w-full flex-col px-2"}`}
        >
          <ToggleIcon
            aria-hidden="true"
            width={20}
            height={20}
            className="shrink-0"
          />
          <span style={open ? undefined : { writingMode: "vertical-rl" }}>
            {title}
          </span>
        </button>
        {open && headerExtra}
      </div>
      <div
        id={contentId}
        hidden={!open}
        className="min-h-0 flex-1"
        style={{ display: open ? "flex" : "none", flexDirection: "column" }}
      >
        {children}
      </div>
    </aside>
  );
}
