# حسابداری NeshanYar — شمای کلی و منطق

منبع واحد برای منطق دامنهٔ حسابداری فرانت. قبل از تغییر در ماژول‌های accounting این فایل را بخوانید. بعد از هر تغییر معنادار در منطق، همین‌جا در **Changelog** و بخش مربوط ثبت کنید.

کد: `src/modules/accounting/` · مسیر UI: `/accounting/*`

---

## Changelog

### 2026-12-20

- اعداد دریافتی از بک‌اند با اعشار اضافه (`50000.00`) در فرم‌ها بدون اعشار نمایش داده می‌شوند. راهنمای ریال به تومان نقطه اعشار را حذف نمی‌کند تا `50000.00` به‌اشتباه `5000000` حساب نشود.
- قیمت فروش پیش‌فرض در ردیف کالا (دسکتاپ و موبایل) به تومان نمایش داده می‌شود و مبلغ ریالی بر ۱۰ تقسیم می‌شود.

### 2026-12-15

- چاپ گردش حساب اشخاص از `GET /accounting/parties/{id}/statement/export` دانلود می‌شود (به‌جای `window.print` محلی).
- جدول گردش حساب اشخاص pagination سروری دارد: `GET /accounting/parties/{id}/statement?page&limit` با `limit=5` و `data.total`.

### 2026-12-14

- جزئیات فاکتور فروش: دکمهٔ «ثبت دریافت جدید» حذف شد؛ همان مدال «تخصیص به فاکتور» را باز می‌کرد.
- چاپ فاکتور فروش/خرید از جزئیات، برگهٔ A4 سیاه‌وسفید با چیدمان سند رسمی است (`window.print` و `@page size: A4`). فقط سطرهای یکی‌درمیان و سرستون خاکستری خیلی روشن‌اند. مواد مصرفی و تخصیص دریافت/چک روی برگه نیستند.

### 2026-12-13

- مغایرت مانده‌ها: دانلود گزارش از `GET /accounting/treasury-accounts/balance-discrepancies/export` با همان فیلترهای لیست (`search` / `type` / `mismatchedOnly`).

### 2026-12-12

- تخصیص به فاکتور فروش چندانتخابی شد: دریافت‌ها با `POST .../settlement/allocations` و `{ paymentIds }`؛ چک‌ها با `POST .../settlement/cheque-allocations` و `{ chequeIds }`. فیلد مبلغ تخصیص حذف شد؛ انتخاب‌ها زیر کمبو به‌صورت Badge قابل‌حذف نمایش داده می‌شوند.
- لیست فاکتورها فیلد `hasReturns` دارد؛ اگر true باشد دکمه «ویرایش فاکتور» در منوی ردیف نشان داده نمی‌شود.

### 2026-12-08

- فاکتور ضایعات بهای واحد و موجودی را فقط از `GET /accounting/invoices/waste/products` می‌خواند (`id`, `name`, `unit`, `quantity`, `unitPrice` که می‌تواند `null` باشد). `defaultSalePrice` و `GET /accounting/products/{id}` در این فرم استفاده نمی‌شوند.
- ویرایش فاکتور ضایعات: `PUT /accounting/invoices/{id}` با همان بدنهٔ ثبت (`date`, `description`, `items[{ productId, quantity }]`). `partyId` و `unitPrice` ارسال نمی‌شوند.
- تسویه فاکتور فروش: اعمال چک از مدال «تخصیص چک به فاکتور» انجام می‌شود. فهرست دریافت‌های قابل تخصیص از `GET /accounting/invoices/{id}/settlement/available-payments` (`data[]`: `paymentId`, `date`, `accountName`, `description`, `amount`, `availableAmount`, `allocatedToInvoice`) و تخصیص چندتایی با `POST .../settlement/allocations` (`{ paymentIds }`). چک‌های قابل تخصیص از `GET /accounting/cheques/available-for-invoice/{invoiceId}` (`data.cheques[]`: `id`, `number`, `bankName`, `amount`, `dueDate`, `allocatedHere`, `availableAmount`) و تخصیص چندتایی با `POST /accounting/invoices/{id}/settlement/cheque-allocations` (`{ chequeIds }`). فاکتور خرید این بخش‌ها را ندارد. `GET .../settlement` هنوز فقط صدا زده می‌شود.

### 2026-12-07

- کاردکس کالا: ستون‌های ورود و خروج (دسکتاپ و موبایل) از `inward` و `outward` گردش خوانده می‌شوند.
- کالاهای قابل ثبت در فاکتور ضایعات از `GET /accounting/invoices/waste/products` می‌آیند، نه از لیست انبار.
- منوی عملیات فاکتور ضایعات دکمهٔ «ویرایش فاکتور» دارد و فرم را از `GET /accounting/invoices/{id}` پر می‌کند. ذخیرهٔ ویرایش هنوز endpoint ندارد.

### 2026-12-06

- وضعیت چک `endorsed` (واگذارشده) به نوع/فیلتر/نشان وضعیت لیست چک‌ها اضافه شد؛ منوی ردیف: سوابق واگذاری + اصلاح واگذاری + تاریخچه.
- مغایرت مانده‌ها: `GET /accounting/treasury-accounts/balance-discrepancies` با فیلترهای `search` / `type` (`cash|bank|petty_cash`) / `mismatchedOnly`؛ پاسخ `{ items, total, checkedAt }` و اقلام با `openingBalance` / `bookBalance` / `ledgerBalance` / `difference` / `result` / `matches` (دادهٔ موقت و سورت محلی حذف شد).
- اصلاح واگذاری چک: `POST /accounting/cheques/{id}/endorsements/reverse` با `{ date, reason? }`؛ مدال ساخته شده ولی هنوز در منوی چک قرار نگرفته (وضعیت نمایش در انتظار تأیید).
- ارائه مجدد چک برگشتی: `POST /accounting/cheques/{id}/bounce/represent` با `{ date, reason? }`؛ از منوی چک برگشتی (دریافتی و پرداختی).
- اصلاح استرداد چک: `POST /accounting/cheques/{id}/refund/reverse` با `{ date, reason? }`؛ در منوی چک باطل‌شدهٔ دریافتی.
- ابطال چک: `POST /accounting/cheques/{id}/cancel` با `{ date, reason? }`؛ مدال تاریخ + شرح به API وصل شد.
- اصلاح برگشت چک: `POST /accounting/cheques/{id}/bounce/reverse` با `{ date, reason? }` برای هر دو نوع چک (دریافتی و پرداختی)؛ مدال فقط تاریخ و شرح/علت می‌گیرد.
- برگشت چک: `POST /accounting/cheques/{id}/bounce` با `{ date, reason?, bounceFee, bounceFeeBankAccountId? }`؛ برای چک پرداختی مبلغ کارمزد از `defaultIssuedBounceFee` تنظیمات چک پیش‌فرض می‌شود (قابل تغییر؛ صفر = بدون کارمزد) و حساب کسر کارمزد وقتی کارمزد > 0 است الزامی است. برای چک دریافتی فقط `date` و `reason?` ارسال می‌شود (بدون `bounceFee` و حساب کارمزد).
- اصلاح وصول چک: `POST /accounting/cheques/{id}/settle/reverse` با `{ date, reason? }`؛ از عملیات «اصلاح وصول» منوی ردیف مدال تاریخ + شرح باز می‌شود.
- خلاصهٔ صندوق: `GET /accounting/treasury-accounts/summary` → `data: { accounts, receipts, payments, cheques }` (کلید چک‌ها `cheques` است).
- استرداد چک: `POST /accounting/cheques/{id}/refund` با `{ date, reason? }`؛ از عملیات «استرداد» منوی ردیف مدال تاریخ + شرح باز می‌شود.
- سوابق واگذاری چک: `GET /accounting/cheques/{id}/endorsements` با اقلام `{ recipientPartyName, date, reason, isReversed, reverseDate, reverseReason, ... }`؛ مدال «تاریخچه واگذاری چک» از منوی ردیف باز می‌شود (وضعیت: `isReversed` → «اصلاح‌شده» / «فعال»؛ تاریخ ثبت چک از `createdAt` لیست).
- برگه‌های دسته‌چک: هر آیتم `data.leaves` علاوه بر `number`/`used` شامل `chequeId`، `status`، `sayadId`، `amount` است؛ لیست برگه‌ها وضعیت، شناسه صیاد و مبلغ را نشان می‌دهد (برای برگ آزاد این‌ها `null` هستند).
- تب «مغایرت مانده‌ها» در `/accounting/fund` برای حساب‌های صندوق/بانک/تنخواه اضافه شد (جدول + فیلترها + چاپ / بررسی مجدد).
- استعلام چک برگشتی: `POST /accounting/cheques/inquiry` با `{ nationalCode }`؛ در صورت وجود `chequeList`/`count` مدال جزئیات آکاردئونی باز می‌شود (مدل پاسخ شامل `personName`, `sumBouncedAmount`, اقلام با `chequeNumber`/`chequeID`/`chequeDate` شمسی YYYYMMDD و …).
- تاریخچه استعلام: `GET /accounting/cheques/inquiry/history` (فیلتر `search` / `fromDate` / `toDate`) و جزئیات با `GET .../history/{id}` → همان مدال آکاردئون؛ ستون‌های «نوع استعلام» و «کاربر» فعلاً `—` (فیلد نام‌دار در API نیست).
- ویرایش چک: فرم از `GET /accounting/cheques/{id}` پر می‌شود، نه از ردیف لیست.
- تاریخچه چک: `GET /accounting/cheques/{id}/history` با اقلام `{ id, fromStatus, toStatus, date, reason, createdByName, ... }`.
- ثبت دریافت/پرداخت: `POST /accounting/payments` با `CreatePaymentDto` (`type`, `purpose`, `date`, `amount`, `partyId`, `lines[{ treasuryAccountId, amount }]`)؛ جمع اقلام باید برابر مبلغ سند باشد.


### 2026-12-02

- موجودی قابل‌فروش در فرم فاکتور از **موجودی فعلی انبار** (`GET /accounting/inventory` → `quantity`) خوانده می‌شود، نه از `openingStock` کالا.
- ثبت/ویرایش فاکتور کش انبار را هم invalidate می‌کند.
- در لیست اصلی فاکتورها فقط `sale` / `purchase` / `waste` می‌آیند. `sales_return` و `purchase_return` فقط در **سوابق برگشت** همان فاکتور فروش/خرید دیده می‌شوند؛ از فیلتر نوع و ویرایش لیست حذف شدند. بک‌اند برگشت را در لیست نمی‌فرستد (فیلتر کلاینتی لازم نیست).
- ویرایش برگشت از مسیر فرم فاکتور فروش/خرید برداشته شد.
- قاعدهٔ پروژه: برای ابهام API/مالکیت داده حدس نزن و هک کلاینتی نزن — بپرس (`AGENTS.md` / `.cursor/rules/ask-dont-guess.mdc`).
- تخفیف: فروش فقط `items[].discountAmount`؛ خرید `discountAmount` سطح فاکتور = فیلد جدا «تخفیف کلی» (علاوه بر تخفیف ردیف در صورت وجود).
- جزئیات فروش/خرید: مالیات و مبلغ نهایی از مقادیر ذخیره‌شدهٔ سند؛ نرخ فعلی تنظیمات فقط در فرم ثبت/ویرایش.
- سقف موجودی فروش/مواد: بودجهٔ مشترک = موجودی انبار + مقدار رزرو همین فاکتور (ویرایش)؛ بین ردیف‌های کالا و مواد مصرفی همان کالا تقسیم می‌شود.
- ویرایش/ثبت: هزینه‌های صفر به‌صورت `0` و مواد خالی به‌صورت `materials: []` ارسال می‌شوند تا روی سرور پاک شوند.

---

## موجودیت‌ها و مسیرها

| حوزه | مسیر UI | API اصلی |
| --- | --- | --- |
| اشخاص | `/accounting/parties` | `/accounting/parties` |
| کالا / خدمت | `/accounting/products` | `/accounting/products` |
| انبار | `/accounting/inventory` | `/accounting/inventory` |
| فاکتورها | `/accounting/invoices` | `/accounting/invoices` |
| صندوق و بانک | `/accounting/fund` | `/accounting/treasury-accounts`, `/payments`, `/cheques` |
| اسناد | `/accounting/journal` | `/accounting/journal` |

---

## کالا و خدمت

- `isService=false` → کالا (موجودی‌پذیر). `isService=true` → خدمت (بدون موجودی).
- موجودی اولیه فقط برای کالا: `POST/GET /accounting/products/{id}/opening-stock` با `{ date, quantity, unitCost }`.
- واحد فروش = `unit`؛ واحد خرید اختیاری = `purchaseUnit` + نسبت `stockUnitsPerPurchaseUnit`.
- مبالغ در UI با **ریال**؛ قیمت فروش پیش‌فرض در فرم و جزئیات به ریال است و در ردیف لیست به تومان (`ریال / 10`) نمایش داده می‌شود.
- مقدار عددی بک‌اند پیش از نمایش در ورودی فرم به عدد ساده تبدیل می‌شود (`50000.00` → `50000`). راهنمای تومان، اعشار را بخشی از عدد می‌خواند.
- KPI لیست از `summary` داخل همان پاسخ لیست محصولات می‌آید.

---

## انبار

- خرید / موجودی اولیه → افزایش؛ فروش / مصرف / ضایعات / برگشت خرید → کاهش (بر اساس نوع گردش بک‌اند).
- موجودی فعلی کالا = فیلد `quantity` در `/accounting/inventory` (منبع حقیقت برای کنترل خروج).
- انواع گردش کاردکس (برچسب فرانت): `opening_balance`, `purchase`, `purchase_return`, `sale`, `waste`, `manual_adjustment`, `manual_consumption` — فعلاً برچسب `sales_return` / `stocktake` ناقص است.
- مقدار ورود و خروج هر ردیف کاردکس از `inward` و `outward` است.
- مصرف: `POST .../consume` `{ reason, description, quantity }`
- اصلاح: `POST .../adjust` `{ reason, description, newQuantity }`
- انبارگردانی: `POST .../stocktake` `{ lines: [{ productId, actualQuantity }] }` بدون `description` در UI.

---

## فاکتورها

### انواع

| type | در لیست اصلی؟ | ثبت از کجا؟ |
| --- | --- | --- |
| `sale` | بله | فرم فروش |
| `purchase` | بله | فرم خرید |
| `waste` | بله | مودال ضایعات |
| `sales_return` | خیر — فقط سوابق فاکتور فروش | `POST /accounting/invoices/{id}/returns` |
| `purchase_return` | خیر — فقط سوابق فاکتور خرید | همان |

### CreateInvoiceDto (فروش / خرید)

- الزامی: `type`, `date`, `partyId`, `items[]` (`productId`, `quantity`, `unitPrice`, اختیاری `discountAmount`, `isTaxExempt`)
- سطح فاکتور: `description`, `discountAmount`
- فروش: `scaffoldingCost` + `scaffoldingOnCustomer`, `installationCost` + `installationOnCustomer`, `saleFreightCost` + `saleFreightOnCustomer` (`OnCustomer` فقط وقتی مبلغ > 0؛ مبلغ صفر با `0` ارسال می‌شود)
- خرید: `freightAmount`, `freightPayer` (`none` \| `supplier` \| `shop`)؛ `freightTreasuryAccountId` در UI هنوز ارسال نمی‌شود
- مواد مصرفی: همیشه `materials` (آرایه؛ خالی = `[]`) با `{ productId, quantity }` — از انبار کسر می‌شوند و **در مبلغ فاکتور نیستند**
- طرف‌حساب: فروش → نقش مشتری؛ خرید → تامین‌کننده

### تخفیف (payload)

- **فروش:** فقط تخفیف هر ردیف → `items[].discountAmount`. سطح فاکتور `discountAmount` ارسال نمی‌شود. در UI «تخفیف کلی» = جمع همان ردیف‌ها (نمایش).
- **خرید:** فیلد جدا «تخفیف کلی» → `discountAmount` سطح فاکتور؛ از جمع ردیف‌ها مستقل است. تخفیف ردیف در صورت پر بودن همچنان روی `items[].discountAmount` می‌رود.

### جمع‌بندی UI فرم

- جمع اقلام = جمع (تعداد × قیمت) ردیف‌ها + داربست + نصب + باربری
- مبلغ پس از تخفیف = جمع اقلام − تخفیف کلی (نمایش)
- VAT در **فرم** از `defaultVatRate` در `/accounting/business-settings`؛ پایه = خالص ردیف‌های غیرمعاف؛ پیش‌فرض ردیف `isTaxExempt=true`
- در **جزئیات** سند ذخیره‌شده: `taxAmount` و `totalAmount`/`finalAmount` سرور؛ بدون محاسبهٔ دوباره با نرخ فعلی

### موجودی در فرم فروش

- انتخاب کالا از `/accounting/products` (`isActive=true`) برای نام، قیمت پیش‌فرض، خدمت بودن.
- موجودی خام از `/accounting/inventory.quantity`.
- در **ایجاد**: بودجه هر کالا = موجودی انبار. در **ویرایش**: بودجه = موجودی انبار + مجموع مقدار همان کالا روی این فاکتور (اقلام فروش غیرخدمت + مواد مصرفی) چون انبار قبلاً کسر کرده.
- سقف هر ردیف/ماده = بودجه − مصرف بقیه ردیف‌ها و مواد همان کالا (تخصیص مشترک).
- خدمت محدودیت موجودی ندارد؛ اقلام خرید محدودیت موجودی ندارند؛ قیمت واحد خرید از ۰ شروع می‌شود؛ فروش از `defaultSalePrice` در صورت وجود.
- مواد مصرفی از لیست انبار انتخاب می‌شوند.
- کالاهای فاکتور ضایعات از `GET /accounting/invoices/waste/products` انتخاب می‌شوند. هر قلم `id`, `name`, `unit`, `quantity`, `unitPrice` دارد. بهای واحد همان `unitPrice` است (`null` یعنی بدون بها).

### چاپ

- دکمهٔ «چاپ فاکتور» در جزئیات فروش/خرید دیالوگ چاپ مرورگر را باز می‌کند. اندازهٔ صفحه A4 است و برگه سیاه‌وسفید است.
- برگه دادهٔ ذخیره‌شدهٔ فاکتور را نشان می‌دهد: صادرکننده، فروشنده و خریدار، اقلام، تخفیف، مالیات، هزینه‌های غیرصفر، مبلغ نهایی و مبلغ به حروف. مواد مصرفی (در مبلغ فاکتور نیستند) و تخصیص دریافت/چک روی برگه نیستند.

### برگشت

- فقط از فاکتور `sale` / `purchase`: `CreateReturnDto` `{ date, description, items: [{ originalInvoiceItemId, quantity }] }`
- مقدار ≤ مانده قابل برگشت (`remainingQuantity` یا quantity − returned)
- نمایش سوابق داخل جزئیات همان فاکتور (`returns[]`)، نه به‌عنوان ردیف مستقل لیست اصلی
- در لیست، `hasReturns=true` یعنی فاکتور برگشت دارد؛ دکمه «ویرایش فاکتور» برای آن ردیف نشان داده نمی‌شود

### تسویه فاکتور فروش

- فقط روی جزئیات فاکتور `sale`. خرید این بخش‌ها را ندارد.
- دریافت‌های قابل تخصیص: `GET /accounting/invoices/{id}/settlement/available-payments` → `data[]` با `paymentId`, `date`, `accountName`, `description`, `amount`, `availableAmount`, `allocatedToInvoice`, `lines[]`.
- تخصیص همان سند: `POST /accounting/invoices/{id}/settlement/allocations` با `{ paymentIds: string[] }` (چندانتخابی؛ بدون مبلغ).
- چک قابل تخصیص: `GET /accounting/cheques/available-for-invoice/{invoiceId}` → `data.cheques[]` با `id`, `number`, `bankName`, `amount`, `dueDate`, `allocatedHere`, `availableAmount`.
- تخصیص چک از مدال «تخصیص چک به فاکتور» (دکمه «اعمال چک به فاکتور»): `POST /accounting/invoices/{id}/settlement/cheque-allocations` با `{ chequeIds: string[] }` (چندانتخابی؛ بدون مبلغ).
- پاسخ `GET /accounting/invoices/{id}/settlement` هنوز در UI استفاده نشده است.

### ضایعات

- کالاهای قابل ثبت: `GET /accounting/invoices/waste/products` با اقلام `{ id, name, unit, quantity, unitPrice }`. `unitPrice` می‌تواند `null` باشد. موجودی قابل خروج = `quantity`. بهای واحد از همین فیلد است، نه از قیمت فروش یا جزئیات کالا.
- ثبت: `POST /accounting/invoices/waste` `{ date, description, items: [{ productId, quantity }] }`
- ویرایش: `PUT /accounting/invoices/{id}` با همان بدنه. از منوی ردیف باز می‌شود. تاریخ و مقدار از جزئیات فاکتور می‌آید و بها و موجودی از فهرست کالاهای ضایعات. سقف مقدار = `quantity` فهرست + مقدار ذخیره‌شدهٔ این فاکتور.

---

## صندوق / چک / دریافت‌پرداخت

- حساب خزانه: `cash` \| `bank` \| `petty_cash`؛ افتتاحیه در create با `openingBalance` + `openingBalanceDate`
- مغایرت مانده‌ها: تب `balance-discrepancy` → `GET /accounting/treasury-accounts/balance-discrepancies` (`search` / `type` / `mismatchedOnly`)؛ ستون‌ها از `openingBalance` / `bookBalance` / `ledgerBalance` / `difference` / `result`؛ `checkedAt` برای زمان آخرین بررسی؛ دانلود از `GET .../balance-discrepancies/export` با همان فیلترها
- چک: `received` / `issued`؛ وصول دریافتی و پاس پرداختی → `POST .../cheques/{id}/settle`؛ واگذاری → `.../endorsements`
- استعلام چک برگشتی: `POST /accounting/cheques/inquiry` → `{ nationalCode }`؛ پاسخ ذخیره‌شده با `chequeList[]` (مبلغ/شماره/صیادی/حساب/شعبه/علت/تاریخ شمسی و …) در مدال جزئیات نمایش داده می‌شود
- تاریخچه استعلام: `GET /accounting/cheques/inquiry/history` و `GET .../history/{id}`؛ دکمه «اطلاعات» جزئیات را از API می‌گیرد و همان مدال نتیجه را باز می‌کند
- تاریخچه چک: `GET /accounting/cheques/{id}/history`
- ثبت دریافت/پرداخت: `POST /accounting/payments`
- بدهی فنی: برگشت/استرداد چک، و گیت وضعیت lifecycle هنوز کامل نیست؛ ویرایش حساب ممکن است opening را دوباره بفرستد

---

## اسناد (دفتر روزنامه)

- لیست `/accounting/journal`؛ فیلتر `sourceType`: `invoice`, `receipt`, `disbursement`, `cheque`, `treasury_opening`, `transfer`, `invoice_inventory`, `manual_stock`, `party_opening`
- KPI از `/accounting/journal/summary`: `documents`, `debitTotal`, `creditTotal`, `unpricedStockMovements`
- سند متوازن وقتی `debitTotal === creditTotal`

---

## بدهی‌های منطقی باز (برای جلسات بعدی)

1. `freightTreasuryAccountId` وقتی باربری خرید عهده فروشگاه است
2. lifecycle چک و ثبت سند صندوق
3. پایه VAT فرم: آیا داربست/نصب/باربری داخل پایه مالیات باشند؟ (نگه‌داشته تا تأیید)
4. `taxRate` خرید: فعلاً نمایشی از تنظیمات؛ منتظر قرارداد بک‌اند
5. برچسب کاردکس `sales_return` (فعلاً ول شده)