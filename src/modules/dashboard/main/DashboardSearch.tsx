"use client";

import { IconMagnifer } from "icons";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import { Kbd } from "./commandPalette/Kbd";
import { preloadCommandPalette } from "./commandPalette/paletteHotkey";
import { useCommandPaletteStore } from "./commandPalette/useCommandPaletteStore";

const SEARCH_LABEL = "جستجو در مشتری‌ها، فرصت‌های فروش، پیگیری‌ها و صفحات";

type DashboardSearchProps = {
  withButton?: boolean;
  className?: string;
};

const DashboardSearch = ({ withButton, className }: DashboardSearchProps) => {
  const setOpen = useCommandPaletteStore((state) => state.setOpen);
  const openPalette = () => setOpen(true);

  return (
    <div
      className={cn(
        "body-base border-border-subtle hover:border-border-strong focus-within:border-border-brandSubtle bg-surface-defaultWhite rounded-8r gap-2x p-8x flex h-10.5 w-full min-w-0 items-center border transition-all",
        className,
      )}
    >
      <button
        type="button"
        onClick={openPalette}
        onPointerEnter={preloadCommandPalette}
        onFocus={preloadCommandPalette}
        aria-haspopup="dialog"
        aria-label={SEARCH_LABEL}
        aria-keyshortcuts="Control+K Meta+K"
        className="gap-8x text-font-neutral @container flex h-full min-w-0 flex-1 cursor-pointer items-center text-start outline-none"
      >
        <IconMagnifer className="shrink-0" />
        {/* Text shortens with the field's width: full → medium → «جستجو...». */}
        <span className="truncate @[14rem]:hidden">جستجو...</span>
        <span className="hidden truncate @[14rem]:inline @[24rem]:hidden">
          جستجو مشتری، فرصت فروش و ...
        </span>
        <span className="hidden truncate @[24rem]:inline">{SEARCH_LABEL}...</span>
        <span className="gap-2x ms-auto hidden shrink-0 md:flex" dir="ltr">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      {withButton ? (
        <Button
          size="sm"
          aria-label={SEARCH_LABEL}
          iconLeft={<IconMagnifer width={20} height={20} />}
          onPress={openPalette}
        />
      ) : null}
    </div>
  );
};

export default DashboardSearch;