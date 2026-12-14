"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { IconContrast, IconMoon, IconSun } from "icons";
import ModalFooter from "@/components/modals/ModalFooter";
import ModalHeader from "@/components/modals/ModalHeader";
import { ResponsiveModal } from "st/components/Modal";
import {
  BRAND_COLORS,
  BRAND_LABELS,
  BRANDS,
  type BrandId,
} from "st/constants/brand";
import { THEME_LABELS, THEMES, type ThemeId } from "st/constants/theme";
import {
  CONTRAST_LABELS,
  CONTRASTS,
  type ContrastId,
} from "st/constants/contrast";
import { DEFAULT_ZOOM, ZOOM_MAX, ZOOM_MIN, ZOOM_STEP } from "st/constants/zoom";
import { useModalController, type ModalRefType } from "st/hooks/ModalRef";
import { applyBrand, useBrand } from "st/hooks/useBrand";
import { applyContrast, useContrast } from "st/hooks/useContrast";
import { applyTheme, useTheme } from "st/hooks/useTheme";
import { applyZoom, useZoom } from "st/hooks/useZoom";
import { cn } from "st/utils/utils";

const THEME_ICONS: Record<ThemeId, ReactNode> = {
  light: <IconSun />,
  dim: <IconContrast />,
  dark: <IconMoon />,
};

type AppearanceSettingsModalProps = {
  ref: ModalRefType;
};

const AppearanceSettingsModal = ({ ref }: AppearanceSettingsModalProps) => {
  const { isOpen, setIsOpen } = useModalController({ ref });
  const theme = useTheme();
  const brand = useBrand();
  const contrast = useContrast();
  const zoom = useZoom();
  const zoomId = useId();

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      modalName="appearance-settings"
      modalClassName="max-w-[600px]"
    >
      <form
        className="gap-24x flex flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          setIsOpen(false);
        }}
      >
        <ModalHeader
          title="تنظیمات ظاهر"
          description="تم، رنگ‌بندی، کنتراست و زوم صفحه را تنظیم کنید"
          onOpenChange={setIsOpen}
        />

        <section className="gap-12x flex flex-col">
          <h6 className="heading-b6">تم</h6>
          <div
            role="radiogroup"
            aria-label="تم"
            className="gap-8x grid grid-cols-3"
          >
            {THEMES.map((id) => {
              const selected = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => applyTheme(id)}
                  className={cn(
                    "gap-8x px-12x py-12x rounded-10r body-base flex cursor-pointer flex-col items-center justify-center border transition-colors outline-none",
                    "focus-visible:ring-border-brand focus-visible:ring-2",
                    selected
                      ? "border-border-brand bg-surface-brandSubtle text-font-brand"
                      : "border-border-subtle bg-surface-defaultWhite text-font-default hover:border-border-brandSubtle hover:bg-surface-subtle",
                  )}
                >
                  <span className="text-font-brand [&_svg]:size-5">
                    {THEME_ICONS[id]}
                  </span>
                  <span>{THEME_LABELS[id]}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gap-12x flex items-center justify-between">
          <h6 className="heading-b6 shrink-0">کنتراست</h6>
          <div role="radiogroup" aria-label="کنتراست" className="gap-8x flex">
            {CONTRASTS.map((id) => {
              const selected = contrast === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => applyContrast(id as ContrastId)}
                  className={cn(
                    "px-12x py-6x rounded-8r body-xs cursor-pointer border transition-colors outline-none",
                    "focus-visible:ring-border-brand focus-visible:ring-2",
                    selected
                      ? "border-border-brand bg-surface-brandSubtle text-font-brand"
                      : "border-border-subtle bg-surface-defaultWhite text-font-default hover:border-border-brandSubtle hover:bg-surface-subtle",
                  )}
                >
                  {CONTRAST_LABELS[id]}
                </button>
              );
            })}
          </div>
        </section>

        <section className="gap-12x flex flex-col">
          <h6 className="heading-b6">رنگ‌بندی</h6>
          <div
            role="radiogroup"
            aria-label="رنگ‌بندی"
            className="gap-8x grid grid-cols-2 sm:grid-cols-3"
          >
            {BRANDS.map((id) => {
              const selected = brand === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => applyBrand(id as BrandId)}
                  className={cn(
                    "gap-8x px-12x py-10x rounded-10r body-xs flex cursor-pointer items-center border transition-colors outline-none",
                    "focus-visible:ring-border-brand focus-visible:ring-2",
                    selected
                      ? "border-border-brand bg-surface-brandSubtle font-medium"
                      : "border-border-subtle bg-surface-defaultWhite hover:border-border-brandSubtle hover:bg-surface-subtle",
                  )}
                >
                  <span
                    aria-hidden
                    className="border-border-subtle size-5 shrink-0 rounded-full border"
                    style={{ backgroundColor: BRAND_COLORS[id] }}
                  />
                  <span className="truncate text-start">
                    {BRAND_LABELS[id]}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="gap-12x flex flex-col max-md:hidden">
          <div className="gap-8x flex items-center justify-between">
            <label htmlFor={zoomId} className="heading-b6">
              زوم صفحه
            </label>
            <div className="gap-8x flex items-center">
              {zoom !== DEFAULT_ZOOM ? (
                <button
                  type="button"
                  onClick={() => applyZoom(DEFAULT_ZOOM)}
                  className={cn(
                    "body-xs text-font-brand cursor-pointer underline-offset-2 outline-none",
                    "focus-visible:ring-border-brand rounded-4r hover:underline focus-visible:ring-2",
                  )}
                >
                  پیش‌فرض {DEFAULT_ZOOM}%
                </button>
              ) : null}
              <span
                className="body-base text-font-brand tabular-nums"
                aria-live="polite"
              >
                {zoom}%
              </span>
            </div>
          </div>

          <div
            className="gap-4x flex flex-col"
            dir="ltr"
            style={
              {
                "--slider-thumb-size": "1.25rem",
                "--attr-min": ZOOM_MIN,
                "--attr-max": ZOOM_MAX,
              } as CSSProperties
            }
          >
            <input
              id={zoomId}
              type="range"
              min={ZOOM_MIN}
              max={ZOOM_MAX}
              step={ZOOM_STEP}
              value={zoom}
              aria-valuemin={ZOOM_MIN}
              aria-valuemax={ZOOM_MAX}
              aria-valuenow={zoom}
              aria-valuetext={`${zoom} درصد`}
              onChange={(event) => applyZoom(Number(event.currentTarget.value))}
              className="ui-zoom-slider"
              style={
                {
                  "--attr-min": ZOOM_MIN,
                  "--attr-max": ZOOM_MAX,
                  "--control-value": zoom,
                } as CSSProperties
              }
            />
            <div className="body-xs text-font-neutral relative h-4">
              <span className="absolute start-0">{ZOOM_MIN}%</span>
              <span
                className={cn(
                  "absolute -translate-x-1/2",
                  zoom === DEFAULT_ZOOM && "text-font-brand font-medium",
                )}
                style={{
                  left: `calc(var(--slider-thumb-size) / 2 + (${DEFAULT_ZOOM} - var(--attr-min)) / (var(--attr-max) - var(--attr-min)) * (100% - var(--slider-thumb-size)))`,
                }}
              >
                {DEFAULT_ZOOM}%
              </span>
              <span className="absolute end-0">{ZOOM_MAX}%</span>
            </div>
          </div>
        </section>

        <ModalFooter
          onOpenChange={setIsOpen}
          submitButtonText="بستن"
          cancelButtonText="انصراف"
          actionsEnd
        />
      </form>
    </ResponsiveModal>
  );
};

export default AppearanceSettingsModal;
