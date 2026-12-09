"use client";

import { Dialog, DialogTrigger, Popover, Button } from "react-aria-components";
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
  ["Ctrl + Click", "انتخاب عضو گروه"],
  ["Shift + Resize", "حفظ تناسب هنگام تغییر اندازه"],
  ["Alt + Resize", "تغییر اندازه از مرکز"],
  ["Ctrl + U", "باز کردن گروه"],
  ["Ctrl + Shift + U", "باز کردن همهٔ گروه‌های داخلی"],
  ["Escape", "لغو عملیات جاری"],
  ...alignmentCommands.map((command) => [command.key, command.label]),
];

const tips = [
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

export default function CanvasHelp() {
  return (
    <DialogTrigger>
      <Button
        aria-label="راهنمای طراحی"
        className="border-border-subtle text-font-default bg-surface-default focus-ring flex size-9 shrink-0 items-center justify-center rounded-full border text-lg shadow-sm"
      >
        <span aria-hidden="true">؟</span>
      </Button>
      <Popover
        placement="top end"
        offset={8}
        className="border-border-subtle bg-surface-defaultWhite text-font-default z-50 w-[min(360px,calc(100vw-24px))] rounded-xl border p-4 shadow-lg"
      >
        <Dialog
          aria-label="راهنمای طراحی"
          className="max-h-[min(480px,65dvh)] overflow-y-auto outline-none"
          dir="rtl"
        >
          {({ close }) => (
            <>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="heading-5">راهنمای طراحی</h2>
                <Button
                  onPress={close}
                  aria-label="بستن راهنما"
                  className="focus-ring flex size-8 shrink-0 items-center justify-center rounded-md"
                >
                  ×
                </Button>
              </div>
              <dl className="space-y-3">
                {tips.map(([title, description]) => (
                  <div key={title}>
                    <dt className="body-base font-bold">{title}</dt>
                    <dd className="body-base text-font-neutral mt-1">
                      {description}
                    </dd>
                  </div>
                ))}
              </dl>
              <section
                className="border-border-subtle mt-4 border-t pt-4"
                aria-labelledby="sketch-shortcuts-heading"
              >
                <h3 id="sketch-shortcuts-heading" className="heading-6 mb-2">
                  میان‌برهای صفحه‌کلید
                </h3>
                <p className="body-base text-font-neutral mb-3">
                  ابتدا روی بوم کلیک کنید. هنگام تایپ در فیلدها، میان‌برهای
                  ویرایش متن فعال‌اند. در مک به‌جای Ctrl از Command استفاده
                  کنید. برای کپی، چسباندن و تکثیر، صفحه‌کلید را انگلیسی کنید.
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
                          dir="ltr"
                          className="bg-surface-default rounded px-2 py-1 text-xs"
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
              </section>
            </>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
