# اپ اندروید (Capacitor)

شل نیتیو اندروید با شروع از `https://tabloyar.com/login` داخل WebView اجرا می‌شود (`com.tabloyar.app`). بیلد Next داخل APK کپی نمی‌شود؛ اپ همیشه وب پروداکشن را لود می‌کند.

مسیرهای مجاز داخل شل: `/login`، `/sign-up`، `/forget-password`، `/dashboard`، `/admin`، `/accounting`. بقیه (مثل صفحه اصلی عمومی) به `/login` برمی‌گردند.

## پیش‌نیاز

- Node.js ۱۸+ (فعلاً Capacitor ۸؛ نسخه ۹ به Node ۲۴ نیاز دارد)
- [Android Studio](https://developer.android.com/studio) با Android SDK
- **JDK ۲۱** برای Gradle (مثلاً [Microsoft OpenJDK 21](https://learn.microsoft.com/en-us/java/openjdk/download#openjdk-21)). JBR داخل Android Studio اگر نسخه ۲۵ باشد با Gradle فعلی خطا می‌دهد (`Unsupported class file major version 69`).
- اینترنت روی دستگاه/امولاتور برای لود سایت

در PowerShell قبل از بیلد خط فرمان:

```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot"
```

در Android Studio: **Settings → Build → Gradle → Gradle JDK** را روی **21** بگذارید.

## اسکریپت‌ها

| دستور | کار |
|--------|-----|
| `npm run android:sync` | همگام‌سازی با URL پروداکشن (`tabloyar.com/login`) |
| `npm run android:sync:emu` | همگام‌سازی برای امولاتور → `http://10.0.2.2:3000/login` |
| `npm run android:open` | باز کردن پروژه در Android Studio |
| `npm run android:assets` | تولید آیکون و اسپلش از `resources/` |

بعد از تغییر [`capacitor.config.ts`](../capacitor.config.ts) حتماً sync بزنید.

### تست روی امولاتور (کد لوکال)

1. `npm run dev` (پورت ۳۰۰۰)
2. `adb reverse tcp:3000 tcp:3000` (امولاتور → localhost سیستم)
3. `npm run android:sync:emu`
4. بیلد/Run یا نصب APK
5. لاگین کنید؛ مجوز نوتیف را بدهید — اعلان تست «اعلان سیستمی فعال شد» باید بیاید
6. برای برگشت به پروداکشن: `npm run android:sync` سپس بیلد دوباره

## بیلد Debug (نصب سریع)

1. `npm run android:sync`
2. `npm run android:open`
3. در Android Studio یک دستگاه/امولاتور انتخاب کنید و Run بزنید

یا از خط فرمان (داخل پوشه `android/`، با SDK و `local.properties` آماده):

```bash
cd android
./gradlew assembleDebug
```

خروجی تقریبی:

`android/app/build/outputs/apk/debug/app-debug.apk`

## بیلد Release (APK / AAB)

1. یک keystore بسازید (یک‌بار) و آن را خارج از گیت نگه دارید:

```bash
keytool -genkey -v -keystore tabloyar-release.keystore -alias tabloyar -keyalg RSA -keysize 2048 -validity 10000
```

2. در `android/app/build.gradle` بخش `signingConfigs` و `buildTypes.release.signingConfig` را با مسیر keystore تنظیم کنید (مقادیر را در فایل لوکال/`keystore.properties` بگذارید؛ keystore را commit نکنید).

3. بیلد:

```bash
cd android
./gradlew assembleRelease
# یا برای توزیع استوری‌شکل:
./gradlew bundleRelease
```

خروجی تقریبی:

- APK: `android/app/build/outputs/apk/release/app-release.apk`
- AAB: `android/app/build/outputs/bundle/release/app-release.aab`

## نکات

- `appId`: `com.tabloyar.app` — قبل از انتشار عمومی در صورت نیاز عوض کنید و دوباره sync کنید.
- دامنه مجاز WebView در `server.allowNavigation` است (`tabloyar.com` و زیر‌دامنه‌ها).
- دکمه برگشت اندروید: اگر تاریخچه WebView باشد عقب می‌رود، وگرنه اپ بسته می‌شود.
- نوتیف سیستم (بدون FCM): بعد از لاگین، JS poll + Local Notifications. `NotificationKeepAliveService` (Foreground Service با نوتیف ماندگار «دریافت اعلان‌ها در پس‌زمینه…») با کوکی سشن، وقتی UI دیده نمی‌شود REST را poll می‌کند تا با رفتن به Home هم اعلان برسد. Force-stop / قطع اجباری سیستم هنوز جلوی نوتیف را می‌گیرد؛ بعد از ریبوت یک‌بار اپ را باز کنید. بدون FCM محدودیت واقعی همین است.
- Safe-area سراسری (targetSdk 36 / edge-to-edge): `body` به مستطیل امن پین می‌شود و با `transform` همه‌ی `position: fixed` (شیت، مودال، فوتر، پورتال) داخل همان جعبه می‌مانند — فایل منبع `app/capacitor-native.css`؛ MainActivity همان CSS را document-start inject می‌کند تا قبل از دیپلوی فرانت هم روی پروداکشن اعمال شود.
- اپ remote URL را لود می‌کند؛ کد فرانت باید روی همان محیطی که APK باز می‌کند deploy شده باشد.
