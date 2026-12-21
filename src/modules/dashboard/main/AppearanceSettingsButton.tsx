"use client";

import { useEffect } from "react";
import { IconUiSetting } from "icons";
import Button from "st/components/Button";
import { BRAND_KEY, BRANDS, type BrandId } from "st/constants/brand";
import { THEME_KEY, THEMES, type ThemeId } from "st/constants/theme";
import { CONTRAST_KEY, CONTRASTS, parseContrast } from "st/constants/contrast";
import { ZOOM_KEY, parseZoom } from "st/constants/zoom";
import { useModalRef } from "st/hooks/ModalRef";
import { applyBrand } from "st/hooks/useBrand";
import { applyContrast } from "st/hooks/useContrast";
import { applyTheme } from "st/hooks/useTheme";
import { applyZoom } from "st/hooks/useZoom";
import { cn } from "st/utils/utils";
import AppearanceSettingsModal from "./AppearanceSettingsModal";

type AppearanceSettingsButtonProps = {
  className?: string;
  variant?: "icon" | "labeled";
};

const AppearanceSettingsButton = ({
  className,
  variant = "icon",
}: AppearanceSettingsButtonProps) => {
  const modalRef = useModalRef();

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme && (THEMES as readonly string[]).includes(savedTheme)) {
      const theme = savedTheme as ThemeId;
      if (theme === document.documentElement.getAttribute("data-theme")) {
        document.cookie = `${THEME_KEY}=${theme};path=/;max-age=31536000;SameSite=Lax`;
      } else {
        applyTheme(theme);
      }
    }

    const savedBrand = localStorage.getItem(BRAND_KEY);
    if (savedBrand && (BRANDS as readonly string[]).includes(savedBrand)) {
      const brand = savedBrand as BrandId;
      if (brand === document.documentElement.getAttribute("data-brand")) {
        document.cookie = `${BRAND_KEY}=${brand};path=/;max-age=31536000;SameSite=Lax`;
      } else {
        applyBrand(brand);
      }
    }

    const savedContrast = localStorage.getItem(CONTRAST_KEY);
    if (
      savedContrast &&
      (CONTRASTS as readonly string[]).includes(savedContrast)
    ) {
      const contrast = parseContrast(savedContrast);
      if (contrast === document.documentElement.getAttribute("data-contrast")) {
        document.cookie = `${CONTRAST_KEY}=${contrast};path=/;max-age=31536000;SameSite=Lax`;
      } else {
        applyContrast(contrast);
      }
    }

    const savedZoom = localStorage.getItem(ZOOM_KEY);
    if (savedZoom != null && savedZoom !== "") {
      const zoom = parseZoom(savedZoom);
      if (String(zoom) === document.documentElement.getAttribute("data-zoom")) {
        document.cookie = `${ZOOM_KEY}=${zoom};path=/;max-age=31536000;SameSite=Lax`;
      } else {
        applyZoom(zoom);
      }
    }
  }, []);

  if (variant === "labeled") {
    return (
      <>
        <Button
          color="ghost"
          aria-label="تنظیمات ظاهری"
          onPress={() => modalRef.current.open()}
          className={cn(
            "border-border-subtle bg-surface-defaultWhite hover:bg-surface-subtle pressed:bg-surface-muted h-10.5 w-full justify-start",
            className,
          )}
          iconLeft={<IconUiSetting />}
        >
          تنظیمات ظاهری
        </Button>
        <AppearanceSettingsModal ref={modalRef} />
      </>
    );
  }

  return (
    <>
      <Button
        iconLeft={<IconUiSetting />}
        color="ghost"
        shape="rounded"
        aria-label="تنظیمات ظاهری"
        onPress={() => modalRef.current.open()}
        className={cn(
          "border-border-subtle bg-surface-defaultWhite hover:bg-surface-subtle pressed:bg-surface-muted",
          className,
        )}
      />
      <AppearanceSettingsModal ref={modalRef} />
    </>
  );
};

export default AppearanceSettingsButton;
