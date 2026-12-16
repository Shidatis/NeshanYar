"use client";
import Button from "st/components/Button";
import ActionMenu from "st/components/ActionMenu";
import { alignmentCommands } from "../../operations/align-selection/definition";

const shortcuts = [
  ["Ctrl + Z", "برگرداندن تغییر"],
  ["Ctrl + Y / Ctrl + Shift + Z", "انجام دوبارهٔ تغییر"],
  ["Ctrl + A", "انتخاب همهٔ اشیا"],
  ["Ctrl + C", "کپی"],
  ["Ctrl + V", "چسباندن"],
  ["Ctrl + D", "تکثیر انتخاب"],
  ["Delete", "حذف انتخاب"],
  ["H", "ابزار دست"],
  ["Space + Drag", "جابجایی موقت نمای بوم"],
  ["Shift + F4", "نمایش کامل صفحه"],
  ["Shift + Click", "افزودن یا حذف از انتخاب"],
  ["Ctrl + G", "گروه‌بندی انتخاب"],
  ["Ctrl + Click", "انتخاب عضو گروه، یک سطح در هر کلیک"],
  ["Alt + Click", "انتخاب شیء زیرین"],
  ["Ctrl + Alt + Click", "انتخاب عضو زیرین گروه"],
  ["Shift + Resize", "حفظ تناسب هنگام تغییر اندازه"],
  ["Shift + Drag", "تنظیم زاویهٔ خط برش در گام‌های ۱۵ درجه‌ای"],
  ["Alt + Resize", "تغییر اندازه از مرکز"],
  ["Ctrl + U", "باز کردن گروه"],
  ["Ctrl + Shift + U", "باز کردن همهٔ گروه‌های داخلی"],
  ["Escape", "لغو عملیات جاری"],
  ...alignmentCommands.map((command) => [command.key, command.label]),
];

const gettingStarted = [
  [
    "افزودن شکل و متن",
    "از نوار ابزار، متن یا شکل دلخواه را انتخاب کنید. فلش کنار شکل‌ها گزینه‌های بیشتری را نمایش می‌دهد.",
  ],
  [
    "ابعاد زمینه",
    "با دکمهٔ «ابعاد زمینه» اندازهٔ صفحه را تغییر دهید. در گوشی این دکمه کنار «لایه‌ها» قرار دارد.",
  ],
  [
    "مدیریت فایل",
    "از «باز کردن» برای بارگذاری طرح، «افزودن SVG» برای واردکردن فایل و Export برای خروجی استفاده کنید. در گوشی، گزینه‌های بیشتر را در بخش بازشوندهٔ هدر پیدا می‌کنید.",
  ],
];

const tips = [
  [
    "ترتیب شکل‌ها",
    "شکل را انتخاب کنید و از «ترتیب» آن را یک سطح یا تا بالاترین و پایین‌ترین سطح جابه‌جا کنید.",
  ],
  ["رنگ‌ها", "پس از انتخاب شکل، رنگ آن را از پالت یا تنظیمات تغییر دهید."],
  [
    "انتخاب و ویرایش",
    "شکل را انتخاب کنید؛ برای ویرایش متن روی آن دوبار کلیک کنید.",
  ],
  [
    "تغییر اندازه",
    "دستگیره‌های شکل را بکشید. Shift تناسب را حفظ می‌کند و Alt اندازه را از مرکز تغییر می‌دهد.",
  ],
  [
    "چرخش",
    "روی شکل انتخاب‌شده دوباره کلیک کنید و دستگیرهٔ چرخش را بکشید. با رهاکردن، پیش‌نمایش اعمال می‌شود.",
  ],
  [
    "انتخاب چندتایی",
    "در دسکتاپ Shift را نگه دارید و روی شکل‌ها کلیک کنید؛ در گوشی از «انتخاب چندتایی» استفاده کنید.",
  ],
  [
    "تنظیمات در گوشی",
    "پس از انتخاب شکل، از منوی روی بوم به ابعاد، زاویه و دیگر تنظیمات دسترسی دارید.",
  ],
  [
    "بازگشت تغییرات",
    "از دکمه‌های Undo و Redo استفاده کنید. Ctrl+Z تغییر آخر را برمی‌گرداند.",
  ],
  ["لغو عملیات", "برای لغو کشیدن یا چرخش، Escape را بزنید."],
];

const cuttingAndExport = [
  [
    "برش مستقیم با قیچی",
    "برای برش یک شکل، ابتدا آن را انتخاب کنید. اگر چیزی انتخاب نشده باشد، خط برش روی همهٔ شکل‌های قابل برش و قابل مشاهده در مسیرش اثر می‌گذارد. در گوشی، «برش» را از منوی ابزار بوم انتخاب کنید.",
  ],
  [
    "کشیدن خط برش",
    "بدون انتخاب، فقط شکل یا گروه رویی برش می‌خورد. برای برش یک عضو گروه، ابتدا با Ctrl و کلیک آن را انتخاب کنید. خط باید مسیر باز را قطع کند یا از دو لبهٔ شکل بسته بگذرد. Shift زاویه را در گام‌های ۱۵ درجه‌ای تنظیم می‌کند. Escape برش را لغو می‌کند و Ctrl+Z آن را برمی‌گرداند.",
  ],
  [
    "لایه‌ها بعد از برش",
    "بزرگ‌ترین تکهٔ هر بخش بریده‌شده کنار اجزای دست‌نخورده در لایهٔ اصلی می‌ماند. هر تکهٔ کوچک‌تر لایهٔ جدا می‌گیرد. مثلاً اگر گوشهٔ یک حرف را ببرید، نقطه‌های کلمه جدا نمی‌شوند.",
  ],
  [
    "برش متن و حروف",
    "ابتدا متن را به منحنی تبدیل کنید. برای باز کردن حلقهٔ حرفی مثل «ط»، خط را از فضای خالی داخل حرف تا بیرون همان لبه بکشید. این برش می‌تواند حلقه را باز کند و حرف همچنان یک‌تکه بماند.",
  ],
  [
    "جوش دادن (Weld)",
    "شکل‌های هم‌پوشان را با هم انتخاب کنید و در تنظیمات «جوش دادن» را بزنید تا مرز مشترک حذف شود. اگر می‌خواهید حروف برش‌خورده را جوش دهید، قطعه‌های موردنظر را دوباره انتخاب کنید.",
  ],
  [
    "خطای حاشیه هنگام خروجی (Export)",
    "اگر ساخت حاشیهٔ داخلی یا خارجی ناموفق باشد، خروجی متوقف می‌شود. نام شکل و ضخامت حاشیه را در پیام خطا ببینید. در تنظیمات همان شکل، ضخامت را کمتر کنید و دوباره خروجی بگیرید.",
  ],
];

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s\u200c\u064b-\u065f]/g, "");
}

function searchHelp(query: string) {
  const words = query.split(/\s+/).map(normalize);
  const matches = (entry: string[]) => {
    const text = normalize(entry.join(" "));
    return words.every((word) => text.includes(word));
  };
  const lessons = [...gettingStarted, ...tips, ...cuttingAndExport].filter(
    matches,
  );
  const keys = shortcuts.filter(matches);
  if (!lessons.length && !keys.length)
    return (
      <p role="status" className="body-base text-font-neutral">
        نتیجه‌ای پیدا نشد.
      </p>
    );
  return (
    <dl className="space-y-3">
      {lessons.map(([title, description]) => (
        <div key={title}>
          <dt className="body-base font-bold">{title}</dt>
          <dd className="body-base text-font-neutral mt-1">{description}</dd>
        </div>
      ))}
      {keys.map(([shortcut, label]) => (
        <div key={shortcut} className="flex flex-wrap justify-between gap-2">
          <dt className="body-base">{label}</dt>
          <dd>
            <kbd
              dir="ltr"
              className="bg-surface-default rounded px-2 py-1 text-xs"
            >
              {shortcut}
            </kbd>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function CanvasHelp() {
  return (
    <ActionMenu
      ariaLabel="راهنمای طراحی"
      placement="bottom end"
      trigger={
        <Button
          color="secondary"
          variant="outlined"
          size="sm"
          aria-label="راهنمای طراحی"
          className="size-9 shrink-0 rounded-full"
        >
          ؟
        </Button>
      }
      items={[]}
      renderSearchResults={searchHelp}
      sections={[
        ["start", "شروع کار"],
        ["edit", "ویرایش طرح"],
        ["cut", "برش و خروجی"],
        ["shortcuts", "میانبرها"],
      ].map(([id, label]) => ({
        id,
        label,
        content: (
          <>
            {" "}
            {id === "shortcuts" ? (
              <>
                <p className="body-base text-font-neutral mb-3">
                  ابتدا روی بوم کلیک کنید. هنگام تایپ در فیلدها، میان‌برهای
                  ویرایش متن فعال‌اند. در مک به‌جای Ctrl از Command استفاده
                  کنید. با تغییر زبان صفحه‌کلید، جای کلیدهای میان‌بر ثابت می‌ماند.
                </p>
                <dl className="space-y-2">
                  {shortcuts.map(([keys, label]) => (
                    <div
                      key={keys}
                      className="border-border-subtle flex flex-wrap items-center justify-between gap-2 border-b pb-2"
                    >
                      <dt className="body-base">{label}</dt>
                      <dd>
                        <kbd
                          dir="rtl"
                          className="bg-surface-default inline-block max-w-full rounded px-2 py-1 text-xs whitespace-normal"
                        >
                          {keys}
                        </kbd>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="body-base text-font-neutral mt-3">
                  Drag یعنی کشیدن با ماوس و Resize یعنی کشیدن دستگیرهٔ تغییر
                  اندازه. ساخت گروه جدید فعلاً غیرفعال است.
                </p>
              </>
            ) : (
              <dl className="space-y-3">
                {(id === "start"
                  ? gettingStarted
                  : id === "cut"
                    ? cuttingAndExport
                    : tips
                ).map(([title, description]) => (
                  <div key={title}>
                    <dt className="body-base font-bold">{title}</dt>
                    <dd className="body-base text-font-neutral mt-1">
                      {description}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </>
        ),
      }))}
    />
  );
}
