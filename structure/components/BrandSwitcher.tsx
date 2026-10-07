"use client";

import { useEffect, useState } from "react";
import type { Key } from "react-aria-components";
import { Menu, MenuItem, MenuTrigger, Popover, Button as AriaButton } from "react-aria-components";
import { IconAltArrowDown } from "icons";
import {
  BRAND_COLORS,
  BRAND_KEY,
  BRAND_LABELS,
  BRANDS,
  DEFAULT_BRAND,
  parseBrand,
  type BrandId,
} from "st/constants/brand";
import { cn } from "st/utils/utils";

function apply(brand: BrandId) {
  document.documentElement.setAttribute("data-brand", brand);
  localStorage.setItem(BRAND_KEY, brand);
  document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
}

function BrandSwatch({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "border-border-subtle inline-block size-4 shrink-0 rounded-full border",
        className,
      )}
      style={{ backgroundColor: color }}
    />
  );
}

type BrandSwitcherProps = {
  initialBrand?: BrandId;
};

const BrandSwitcher = ({ initialBrand }: BrandSwitcherProps) => {
  const [brand, setBrand] = useState<BrandId>(
    () =>
      initialBrand ??
      (typeof document !== "undefined"
        ? parseBrand(document.documentElement.getAttribute("data-brand"))
        : DEFAULT_BRAND),
  );

  useEffect(() => {
    const saved = localStorage.getItem(BRAND_KEY);
    if (!saved || !(BRANDS as readonly string[]).includes(saved)) {
      return;
    }
    const parsed = saved as BrandId;
    const baseline =
      initialBrand ??
      parseBrand(document.documentElement.getAttribute("data-brand"));
    if (parsed === baseline) {
      document.cookie = `${BRAND_KEY}=${parsed};path=/;max-age=31536000;SameSite=Lax`;
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBrand(parsed);
    apply(parsed);
  }, [initialBrand]);

  const select = (next: BrandId) => {
    setBrand(next);
    apply(next);
  };

  const onAction = (key: Key) => {
    select(String(key) as BrandId);
  };

  return (
    <MenuTrigger>
      <AriaButton
        aria-label="انتخاب برند"
        className={cn(
          "gap-8x px-8x py-4x border-border-subtle bg-surface-defaultWhite",
          "body-xs text-font-default flex h-8 items-center rounded-8r border",
          "outline-none transition-colors",
          "hover:bg-surface-subtle pressed:bg-surface-muted",
          "focus-visible:ring-border-brand focus-visible:ring-2",
        )}
      >
        <BrandSwatch color={BRAND_COLORS[brand]} />
        <span className="max-w-24 truncate">{BRAND_LABELS[brand]}</span>
        <IconAltArrowDown width={16} height={16} className="text-font-neutral shrink-0" />
      </AriaButton>
      <Popover
        placement="bottom end"
        offset={8}
        dir="rtl"
        className="entering:animate-in entering:fade-in entering:zoom-in-95 entering:duration-200 exiting:animate-out exiting:fade-out exiting:zoom-out-95 exiting:duration-150 z-50 overflow-visible bg-transparent p-0 shadow-none outline-none"
      >
        <Menu
          aria-label="برندها"
          onAction={onAction}
          selectedKeys={new Set([brand])}
          selectionMode="single"
          className="border-border-subtle bg-surface-defaultWhite py-8x rounded-12r flex min-w-40 flex-col overflow-hidden border shadow-md outline-none"
        >
          {BRANDS.map((id) => (
            <MenuItem
              key={id}
              id={id}
              textValue={BRAND_LABELS[id]}
              className={cn(
                "gap-12x px-12x py-8x body-xs text-font-default flex cursor-pointer items-center outline-none",
                "data-[focused]:bg-surface-brandSubtle data-[hovered]:bg-surface-brandSubtle",
                brand === id && "bg-surface-brandSubtle font-medium",
              )}
            >
              <BrandSwatch color={BRAND_COLORS[id]} />
              <span>{BRAND_LABELS[id]}</span>
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
};

export default BrandSwitcher;