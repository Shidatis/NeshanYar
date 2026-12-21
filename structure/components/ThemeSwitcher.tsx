"use client";

import { useEffect, type ReactNode } from "react";
import { IconContrast, IconMoon, IconSun } from "icons";
import Button from "st/components/Button";
import { applyTheme, useTheme } from "st/hooks/useTheme";
import { cn } from "st/utils/utils";
import { THEME_KEY, THEME_LABELS, THEMES, type ThemeId } from "st/constants/theme";

type ThemeSwitcherProps = {
  initialTheme?: ThemeId;
  className?: string;
};

const THEME_ICONS: Record<ThemeId, ReactNode> = {
  light: <IconSun />,
  dim: <IconContrast />,
  dark: <IconMoon />,
};

const ThemeSwitcher = ({ initialTheme, className }: ThemeSwitcherProps) => {
  const theme = useTheme(initialTheme);
  const next: ThemeId = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (!saved || !(THEMES as readonly string[]).includes(saved)) {
      return;
    }
    if (saved === document.documentElement.getAttribute("data-theme")) {
      document.cookie = `${THEME_KEY}=${saved};path=/;max-age=31536000;SameSite=Lax`;
      return;
    }
    applyTheme(saved as ThemeId);
  }, []);

  return (
    <Button
      iconLeft={THEME_ICONS[theme]}
      color="ghost"
      shape="rounded"
      aria-label={`تم ${THEME_LABELS[theme]}؛ تغییر به ${THEME_LABELS[next]}`}
      onPress={() => applyTheme(next)}
      className={cn(
        "border-border-subtle bg-surface-defaultWhite hover:bg-surface-subtle pressed:bg-surface-muted",
        className,
      )}
    />
  );
};

export default ThemeSwitcher;
