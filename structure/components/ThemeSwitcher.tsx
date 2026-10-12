"use client";

import { useEffect } from "react";
import { IconMoon, IconSun } from "icons";
import Button from "st/components/Button";
import { applyTheme, useTheme } from "st/hooks/useTheme";
import { THEME_KEY, THEME_LABELS, THEMES, type ThemeId } from "st/constants/theme";

type ThemeSwitcherProps = {
  initialTheme?: ThemeId;
  className?: string;
};

const ThemeSwitcher = ({ initialTheme, className }: ThemeSwitcherProps) => {
  const theme = useTheme(initialTheme);
  const next: ThemeId = theme === "dark" ? "light" : "dark";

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
      iconLeft={theme === "dark" ? <IconSun /> : <IconMoon />}
      color="ghost"
      shape="rounded"
      aria-label={`تغییر به تم ${THEME_LABELS[next]}`}
      onPress={() => applyTheme(next)}
      className={className}
    />
  );
};

export default ThemeSwitcher;
