# حسابداری NeshanYar — شمای کلی و منطق

منبع واحد برای منطق دامنهٔ حسابداری فرانت. قبل از تغییر در ماژول‌های accounting این فایل را بخوانید. بعد از هر تغییر معنادار در منطق، همین‌جا در **Changelog** و بخش مربوط ثبت کنید.

کد: `src/modules/accounting/` · مسیر UI: `/accounting/*`

---

## Changelog

### 2026-12-02

- موجودی قابل‌فروش در فرم فاکتور از **موجودی فعلی انبار** (`GET /accounting/inventory` → `quantity`) خوانده می‌شود، نه از `openingStock` کالا.
- ثبت/ویرایش فاکتور کش انبار را هم invalidate می‌کند.
- در لیست اصلی فاکتورها فقط `sale` / `purchase` / `waste` می‌آیند. `sales_return` و `purchase_return` فقط در **سوابق برگشت** همان فاکتور فروش/خرید دیده می‌شوند؛ از فیلتر نوع و ویرایش لیست حذف شدند. بک‌اند برگشت را در لیست نمی‌فرستد (فیلتر کلاینتی لازم نیست).
- ویرایش برگشت از مسیر فرم فاکتور فروش/خرید برداشته شد.
- قاعدهٔ پروژه: برای ابهام API/مالکیت داده حدس نزن و هک کلاینتی نزن — بپرس (`AGENTS.md` / `.cursor/rules/ask-dont-guess.mdc`).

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
- مبالغ در UI با **ریال** (لیست قیمت فروش فعلاً یک ناسازگاری تومان دارد — بدهی فنی).
- KPI لیست از `summary` داخل همان پاسخ لیست محصولات می‌آید.

---

## انبار

- خرید / موجودی اولیه → افزایش؛ فروش / مصرف / ضایعات / برگشت خرید → کاهش (بر اساس نوع گردش بک‌اند).
- موجودی فعلی کالا = فیلد `quantity` در `/accounting/inventory` (منبع حقیقت برای کنترل خروج).
- انواع گردش کاردکس (برچسب فرانت): `opening_balance`, `purchase`, `purchase_return`, `sale`, `waste`, `manual_adjustment`, `manual_consumption` — فعلاً برچسب `sales_return` / `stocktake` ناقص است.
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
- فروش: `scaffoldingCost` + `scaffoldingOnCustomer`, `installationCost` + `installationOnCustomer`, `saleFreightCost` + `saleFreightOnCustomer` (فعلاً OnCustomer همیشه true وقتی مبلغ > 0)
- خرید: `freightAmount`, `freightPayer` (`none` \| `supplier` \| `shop`)؛ `freightTreasuryAccountId` در UI هنوز ارسال نمی‌شود
- مواد مصرفی: `materials[{ productId, quantity }]` — از انبار کسر می‌شوند و **در مبلغ فاکتور نیستند**
- طرف‌حساب: فروش → نقش مشتری؛ خرید → تامین‌کننده

### جمع‌بندی UI فرم

- جمع اقلام = جمع (تعداد × قیمت) ردیف‌ها + داربست + نصب + باربری
- تخفیف کلی فروش = مجموع تخفیف ردیف‌ها (و همان در `discountAmount` سطح فاکتور)
- تخفیف کلی خرید = فیلد جدا `overallDiscount` → `discountAmount` (هم‌زمان تخفیف ردیف هم می‌رود — ریسک دوباره‌کاری با بک‌اند)
- مبلغ پس از تخفیف = جمع اقلام − تخفیف کلی
- VAT از `defaultVatRate` در `/accounting/business-settings`؛ پایه = خالص ردیف‌های غیرمعاف؛ پیش‌فرض ردیف `isTaxExempt=true`

### موجودی در فرم فروش

- انتخاب کالا از `/accounting/products` (`isActive=true`) برای نام، قیمت پیش‌فرض، خدمت بودن.
- سقف موجودی و رد کالای صفر از `/accounting/inventory.quantity`.
- خدمت محدودیت موجودی ندارد؛ خرید محدودیت موجودی ندارد؛ قیمت واحد خرید از ۰ شروع می‌شود؛ فروش از `defaultSalePrice` در صورت وجود.
- مواد مصرفی و ضایعات از لیست انبار انتخاب می‌شوند.

### برگشت

- فقط از فاکتور `sale` / `purchase`: `CreateReturnDto` `{ date, description, items: [{ originalInvoiceItemId, quantity }] }`
- مقدار ≤ مانده قابل برگشت (`remainingQuantity` یا quantity − returned)
- نمایش سوابق داخل جزئیات همان فاکتور (`returns[]`)، نه به‌عنوان ردیف مستقل لیست اصلی

### ضایعات

- `POST /accounting/invoices/waste` `{ date, description, items: [{ productId, quantity }] }` از موجودی انبار

---

## صندوق / چک / دریافت‌پرداخت

- حساب خزانه: `cash` \| `bank` \| `petty_cash`؛ افتتاحیه در create با `openingBalance` + `openingBalanceDate`
- چک: `received` / `issued`؛ وصول دریافتی و پاس پرداختی → `POST .../cheques/{id}/settle`؛ واگذاری → `.../endorsements`
- بدهی فنی: ثبت سند دریافت/پرداخت، تاریخچه/برگشت/استرداد چک، و گیت وضعیت lifecycle هنوز کامل نیست؛ ویرایش حساب ممکن است opening را دوباره بفرستد

---

## اسناد (دفتر روزنامه)

- لیست `/accounting/journal`؛ فیلتر `sourceType`: `invoice`, `receipt`, `disbursement`, `cheque`, `treasury_opening`, `transfer`, `invoice_inventory`, `manual_stock`, `party_opening`
- KPI از `/accounting/journal/summary`: `documents`, `debitTotal`, `creditTotal`, `unpricedStockMovements`
- سند متوازن وقتی `debitTotal === creditTotal`

---

## بدهی‌های منطقی باز (برای جلسات بعدی)

1. تخصیص مشترک موجودی بین چند ردیف فاکتور و مواد مصرفی
2. رفتار دقیق `discountAmount` سطح فاکتور در برابر تخفیف ردیف (بک‌اند)
3. پاک‌سازی هزینه‌ها/مواد در PATCH وقتی صفر/خالی می‌شوند
4. `freightTreasuryAccountId` وقتی باربری خرید عهده فروشگاه است
5. lifecycle چک و ثبت سند صندوق
6. واحد نمایش قیمت کالا (تومان در لیست در برابر ریال جاهای دیگر)
