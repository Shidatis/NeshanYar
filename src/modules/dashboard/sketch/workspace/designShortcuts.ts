import { shortcutCode } from "./shortcutCode";

// Physical keys keep commands independent of the current keyboard layout.
export const designShortcuts = [
  ["curves", "Ctrl+Q", "تبدیل متن به منحنی", "Shift+Q"],
  ["apart", "Ctrl+K", "جداسازی اجزا", "Shift+K"],
  ["forward", "Ctrl+PageUp", "یک سطح بالاتر", "Alt+PageUp"],
  ["backward", "Ctrl+PageDown", "یک سطح پایین‌تر", "Alt+PageDown"],
  ["front", "Shift+PageUp", "روی همه در گروه یا لایه"],
  ["back", "Shift+PageDown", "پشت همه در گروه یا لایه"],
  ["pageFront", "Ctrl+Home", "روی همه در صفحه"],
  ["pageBack", "Ctrl+End", "پشت همه در صفحه"],
  ["rectangle", "F6", "مستطیل", "Shift+R"],
  ["circle", "Shift+F7", "دایره"],
  ["ellipse", "F7", "بیضی", "Shift+E"],
  ["text", "F8", "متن", "Shift+T"],
  ["pentagon", "Y", "چندضلعی (پنج‌ضلعی)"],
  ["stroke", "F12", "تنظیمات حاشیه", "Shift+O"],
  ["fill", "Shift+F11", "رنگ داخل", "Shift+F"],
  ["open", "Ctrl+O", "باز کردن فایل SVG", "Alt+O"],
  ["import", "Ctrl+I", "افزودن SVG", "Shift+I"],
  ["download", "Ctrl+E", "دانلود خروجی SVG", "Alt+E"],
  ["knife", "K", "برش مستقیم"],
  ["weld", "W", "جوش دادن"],
  ["select", "V", "ابزار انتخاب"],
  ["ruler", "M", "خط‌کش"],
  ["help", "F1", "راهنمای طراحی", "Shift+H"],
  ["assistant", "Ctrl+Shift+A", "دستیار هوش مصنوعی", "Shift+A"],
  ["next", "Tab", "انتخاب شیء بعدی"],
  ["previous", "Shift+Tab", "انتخاب شیء قبلی"],
] as const;

export type DesignCommand = typeof designShortcuts[number][0];
const bindings = new Map<string, DesignCommand>();
for (const [command, key, , alternate] of designShortcuts) {
  bindings.set(key, command);
  if (alternate) bindings.set(alternate, command);
}

type Keys = Pick<KeyboardEvent, "code" | "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">;
export function designShortcut(event: Keys) {
  const key = shortcutCode(event).replace(/^Key([A-Z])$/, "$1");
  const ctrl = event.ctrlKey || event.metaKey;
  if (ctrl && event.altKey) return;
  const binding = (ctrl ? "Ctrl+" : "") + (event.altKey ? "Alt+" : "") +
    (event.shiftKey ? "Shift+" : "") + key;
  return bindings.get(binding);
}

export function nudgeMm(event: Keys) {
  const ctrl = event.ctrlKey || event.metaKey;
  if (event.altKey || (ctrl && event.shiftKey)) return;
  const step = event.shiftKey ? 10 : ctrl ? 0.1 : 1;
  switch (shortcutCode(event)) {
    case "ArrowUp": return { x: 0, y: -step };
    case "ArrowDown": return { x: 0, y: step };
    case "ArrowLeft": return { x: -step, y: 0 };
    case "ArrowRight": return { x: step, y: 0 };
  }
}
