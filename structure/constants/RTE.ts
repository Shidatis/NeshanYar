import type { Config as ConfigType } from "jodit/esm/config";

/** آیکن دکمهٔ «پیش‌نمایش» — به‌صورت SVG خام در `controls.preview.icon` پاس داده می‌شود. */
export const JODIT_PREVIEW_ICON_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"/></svg>';

export const JODIT_FA_I18N: Record<string, string> = Object.freeze({
  bold: "پررنگ",
  italic: "مورب",
  underline: "زیرخط",
  undo: "واگرد",
  redo: "ازنو",
  align: "تراز متن",
  "align left": "تراز به چپ",
  "align right": "تراز به راست",
  "align center": "تراز وسط",
  "align justify": "تراز دوطرفه",
  "insert unordered list": "فهرست نقطه‌ای",
  "insert ordered list": "فهرست شماره‌دار",
  ul: "فهرست",
  default: "پیش‌فرض",
  Default: "پیش‌فرض",
  circle: "دایره",
  Circle: "دایره",
  dot: "نقطه",
  Dot: "نقطه",
  Quadrate: "مربع",
  ol: "فهرست شماره‌دار",
  "insert link": "درج پیوند",
  link: "پیوند",
  "insert image": "درج تصویر",
  image: "تصویر",
  video: "ویدیو",
  "Lower Alpha": "حروف کوچک",
  "Upper Alpha": "حروف بزرگ",
  "Lower Roman": "حروف کوچک رومی",
  "Upper Roman": "حروف بزرگ رومی",
  "Lower Greek": "حروف کوچک یونانی",
  "Upper Greek": "حروف بزرگ یونانی",
  "Line height": "فاصله خط",
  "Heading 1": "عنوان 1",
  "Heading 2": "عنوان 2",
  "Heading 3": "عنوان 3",
  "Heading 4": "عنوان 4",
  Paragraph: "پاراگراف",
  Quote: "نقل قول",
  code: "کد",
  "Insert format block": "درج بلوک",
  "insert youtube/vimeo video": "درج ویدیو",
  source: "کد HTML",
  "Change mode": "درج کد منبع",
  "Font size": "اندازه فونت",
  "Font family": "فونت",
  "Font color": "رنگ فونت",
  "Show all": "نمایش همه",
  "Strike through": "خط خورده",
  "clear formatting": "پاک کردن قالب",
  Spellcheck: "بررسی زبان",
  "Speech Recognize": "تشخیص صوتی",
  Sound: "صوت",
  "Interim Results": "نتیجه میانی",
  "Fill color or set the text color": "رنگ پس زمینه یا رنگ متن",
  Text: "متن",
  Background: "پس زمینه",
  "Increase Indent": "افزایش اندازه فاصله",
  "Decrease Indent": "کاهش اندازه فاصله",
  Upload: "بارگذاری",
  URL: "از پیوند",
  Insert: "درج",
  "Class name": "نام کلاس",
  "Drop image": "بارگذاری تصویر",
  "or click": "یا کلیک کنید",
  "Alternative text": "متن جایگزین",
  "Drop file": "بارگذاری فایل",
  "Embed code": "کد ریشه",
  "Open in fullsize": "تمام صفحه",
  Preview: "پیش نمایش",
  Print: "چاپ",
  "Insert table": "درج جدول",
  "Insert Horizontal Line": "درج خط افقی",
  "Insert Special Character": "درج نماد خاص",
  Border: "مرز",
  "Vertical align": "تراز عمودی",
  "Horizontal align": "تراز افقی",
  Normal: "پیش‌فرض",
  Align: "تراز تصویر",
  Left: "چپ",
  Center: "وسط",
  Right: "راست",
  Top: "بالا",
  Middle: "وسط",
  Bottom: "پایین",
  "Image properties": "ویژگی‌های تصویر",
  Alternative: "متن جایگزین",
  Caption: "زیرنویس",
  Styles: "استایل",
  Classes: "کلاس‌ها",
  Margin: "حاشیه",
  top: "بالا",
  right: "راست",
  bottom: "پایین",
  left: "چپ",
  Split: "جداسازی",
  "Split vertical": "جداسازی عمودی",
  "Split horizontal": "جداسازی افقی",
  Delete: "حذف",
  "Delete table": "حذف جدول",
  "Delete row": "حذف ردیف",
  "Delete column": "حذف ستون",
  "Empty cell": "حذف سلول",
  "Add row": "افزودن ردیف",
  "Insert row above": "افزودن ردیف بالا",
  "Insert row below": "افزودن ردیف پایین",
  "Add column": "افزودن ردیف",
  "Insert column after": "افزودن ردیف بعد",
  "Insert column before": "افزودن ردیف قبل",
  Merge: "ادغام",
  "Paste from clipboard": "درج از کلیپ بورد",
  "Paste Storage": "درج از ذخیره ساز",
  Find: "جستجو",
  "Find Next": "جستجو بعدی",
  "Find Previous": "جستجو قبلی",
  Replace: "جایگزینی",
  "Cut selection": "برش",
  "Copy selection": "کپی",
  "Select all": "انتخاب همه",
  "Open in new tab": "باز کردن در صفحه جدید",
  "No follow": "بدون انتقال اعتبار سئو",
  "Search for": "جستجو",
});

export const TOOLBAR_BUTTONS =
  "bold,italic,underline,strikethrough,|,font,fontsize,brush,paragraph,|,align,|,ul,ol,outdent,indent,|,link,customImage,video,customTable,|,undo,redo,|,cut,copy,paste,find,selectall,|,source,print,fullsize,preview";

/** فونت‌های پروژه که در layout به‌صورت CSS variable لود می‌شوند */
const RTE_PROJECT_FONTS = [
  { cssVar: "--font-iransans", label: "ایران‌سنس" },
  { cssVar: "--font-shabnam", label: "شبنم" },
  { cssVar: "--font-kahroba-vf", label: "کهربا" },
] as const;

/**
 * لیست فونت RTE با نام واقعی font-family (نه var()).
 * جودیت برای اعمال/تشخیص فونت به نام computed نیاز دارد؛ var() معمولاً اعمال نمی‌شود.
 */
export function resolveRteFontList(): Record<string, string> {
  const list: Record<string, string> = { "": "پیش‌فرض" };

  if (typeof window !== "undefined") {
    const root = getComputedStyle(document.documentElement);
    for (const { cssVar, label } of RTE_PROJECT_FONTS) {
      const family = root.getPropertyValue(cssVar).trim();
      if (family) list[family] = label;
    }
  }

  list["Tahoma, Geneva, sans-serif"] = "تاهوما";
  list["Arial, Helvetica, sans-serif"] = "Arial";
  return list;
}

export const DEFAULT_RTE_CONFIG = {
  readonly: false,
  direction: "rtl",
  placeholder: "محتوای مقاله را بنویسید...",
  height: 400,
  toolbarButtonSize: "middle",
  buttons: TOOLBAR_BUTTONS,
  buttonsMD: TOOLBAR_BUTTONS,
  buttonsSM: TOOLBAR_BUTTONS,
  buttonsXS: TOOLBAR_BUTTONS,
  theme: "default",
  language: "fa",
  showCharsCounter: false,
  showWordsCounter: false,
  showXPathInStatusbar: false,
  askBeforePasteHTML: false,
  askBeforePasteFromWord: false,
  defaultActionOnPaste: "insert_clear_html",
  disablePlugins: ["add-new-line"],
  // آپلود تصویر از FileUploadProvider انجام می‌شود؛ مسیر base64/blob جودیت خاموش است
  uploader: {
    insertImageAsBase64URI: false,
  },
  imageProcessor: {
    replaceDataURIToBlobIdInView: false,
  },
  enableDragAndDropFileToEditor: false,
  i18n: {
    fa: JODIT_FA_I18N,
  },
  style: {
    fontSize: "14px",
    fontFamily: "var(--fontfamily-iransans)",
  },
  editorClassName: "jodit-wysiwyg-custom",
  iframe: false,
  enter: "p",
  sourceEditor: "area",
  beautifyHTML: false,
} as unknown as Partial<ConfigType>;
