import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import CanvasHelp from "./CanvasHelp";

const search = vi.hoisted(() => ({ query: "" }));

vi.mock("st/components/ActionMenu", () => ({
  default: (props: {
    sections: { id: string; content: ReactNode }[];
    renderSearchResults: (query: string) => ReactNode;
  }) =>
    search.query
      ? props.renderSearchResults(search.query)
      : props.sections.find(({ id }) => id === "cut")?.content,
}));

it.each([
  ["", "برش مستقیم با قیچی"],
  ["برش حروف", "منحنی"],
  ["open", "ابعاد زمینه"],
  ["import", "لایه‌ها و ابعاد زمینهٔ فعلی حفظ می‌شوند"],
  ["قیمت گذاری", "مرحلهٔ بعد"],
  ["هوش مصنوعی", "انتقال به بوم"],
  ["تغییرات طرح قبلی", "اعمال تغییرات"],
  ["تاریخچه طرح", "استفاده از این طرح"],
  ["موبایل زوم", "دو انگشت"],
  ["فرصت فروش", "ثبت طرح و محاسبه قیمت"],
  ["زمینه دستیار قیمت", "روی بوم می‌ماند"],
  ["خود تقاطع", "نمایش نقطه"],
  ["نقطه بعدی", "Ctrl+Z"],
  ["export", "متن در حال تایپ"],
  ["فونت انگلیسی", "Bebas Neue"],
  ["فونت ناسازگار", "غیرفعال"],
  ["تراز", "آخرین انتخاب"],
  ["گروه بندی", "حداقل دو شکل"],
  ["0.02", "ضخامت"],
  ["Ctrl+Enter", "پایان ویرایش متن"],
  ["بدون انتخاب", "شکل یا گروه رویی"],
  ["weld", "جوش دادن"],
  ["حاشيه خروجی", "ضخامت"],
  ["Ctrl+K", "جداسازی اجزا"],
  ["Shift+PageUp", "روی همه"],
  ["Ctrl+Shift+A", "دستیار هوش مصنوعی"],
  ["زاویه برش", "Shift"],
])("shows the relevant guide for '%s'", (query, expected) => {
  search.query = query;
  expect(renderToStaticMarkup(<CanvasHelp />)).toContain(expected);
});
