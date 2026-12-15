<div align="center" dir="rtl">

<img src="docs/assets/logo.png" width="96" alt="لوگوی Unique Scanner">

# UNIQUE SCANNER

**اسکنر فقط‌خواندنیِ بکدور برای ریسورس‌های FiveM**

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-e8c268?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.3.1-e8c268?style=flat-square)](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Windows%20x64-444?style=flat-square)](#-نصب)

[**English**](README.md) · [**فارسی**](README.fa.md) · [**وب‌سایت**](https://arshiahub.ir/Scanner) · [**دانلود**](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest)

</div>

<div dir="rtl">

---

## 🛡️ این برنامه چیه؟

Unique Scanner پوشه‌ی `resources` سرورت رو می‌گرده و الگوهایی که بکدورها معمولاً ازشون استفاده می‌کنن رو پیدا می‌کنه:
اجرای کد از راه دور، دزدیدن رمز RCON و دیتابیس و کلید لایسنس، دادن دسترسی ادمین مخفی، متن‌های قایم‌شده و…
برای هر مورد، یه توضیح ساده و پیشنهاد رفع مشکل به **فارسی یا انگلیسی** نشون داده می‌شه.

> این برنامه یه اسکنر **ایستاست**. هیچ فایلی رو اجرا، ویرایش، جابه‌جا یا حذف نمی‌کنه.

## 📸 اسکرین‌شات‌ها

<div align="center">

<img src="docs/screenshots/results-fa.png" width="860" alt="Unique Scanner — نتایج اسکن (فارسی)">

<sub>صفحه‌ی نتایج؛ برای هر مورد یه توضیح ساده و راه‌حل داره. (داده‌ی نمونه)</sub>

<br><br>

<img src="docs/screenshots/results-en.png" width="860" alt="Unique Scanner — results screen (English)">

<sub>The same screen in English (LTR)</sub>

<br><br>

| صفحه‌ی اصلی | در حال اسکن |
|:---:|:---:|
| <img src="docs/screenshots/home-fa.png" width="420" alt="صفحه‌ی اصلی"> | <img src="docs/screenshots/scanning-fa.png" width="420" alt="در حال اسکن"> |

</div>

## ✨ امکانات

| | |
|---|---|
| 🔒 **فقط‌خواندنی** | فایل‌ها فقط خونده می‌شن؛ نه اجرا، نه تغییر، نه آپلود. |
| 🧠 **۱۰ قانون تشخیص** | اجرای راه دور، سرقت رمزها، بکدور ادمین، متن قایم‌شده، اجرای دستور سیستم‌عامل و… |
| 🔍 **رمزگشایی متن‌های قایم‌شده** | داخل `\x..`، `string.char`، `fromCharCode` و Base64 رو هم می‌گرده. |
| 🧩 **آگاه از ریسورس** | نتایج رو بر اساس ریسورس (نزدیک‌ترین `fxmanifest.lua`) دسته‌بندی می‌کنه. |
| 🧾 **گزارش HTML** | با یک کلیک یه گزارش مستقل برای اشتراک با تیمت می‌گیری. |
| 🙈 **فهرست نادیده‌گرفتن** | موارد اشتباه (false positive) رو یک بار علامت بزن، تو اسکن‌های بعدی نمیاد. |
| 🌐 **رابط دو زبانه** | فارسی (راست‌به‌چپ) و انگلیسی، هر موقع خواستی عوض کن. |
| 🔄 **به‌روزرسانی امن** | بررسی اختیاری نسخه‌ی جدید از GitHub Releases با تأیید SHA-256. |

## 🚀 نصب

۱. به صفحه‌ی [**Releases**](https://github.com/ArshiaRahnama/Unique_Scanner/releases/latest) برو.
۲. فایل `Unique-Scanner-<version>.zip` رو دانلود کن (فایل `.sha256` برای بررسی سالم بودن دانلود اختیاریه).
۳. از حالت زیپ دربیار و **`Unique Scanner.exe`** رو اجرا کن.
۴. روی **انتخاب پوشه** بزن، پوشه‌ی `resources` سرورت رو انتخاب کن و نتایج رو ببین.

> اگه نسخه به‌صورت چند تکه (`.zip.1` تا `.zip.5`) منتشر شده بود، همه رو کنار `join.bat` بذار و اجراش کن،
> بعد زیپِ ساخته‌شده رو extract کن.

### بررسی سالم بودن فایل (اختیاری)

```powershell
Get-FileHash .\Unique-Scanner-1.3.1.zip -Algorithm SHA256
```

نتیجه رو با فایل `.sha256` ضمیمه‌ی Release مقایسه کن.

## 🔎 چی رو پیدا می‌کنه؟

| شدت | قانون | معنی |
|---|---|---|
| 🔴 بحرانی | `remote_exec` | کد رو از یه آدرس ناشناس می‌گیره **و** اجرا می‌کنه. |
| 🔴 بحرانی | `secret_exfil` | رمز RCON / دیتابیس / لایسنس رو می‌خونه **و** به آدرس ناشناس می‌فرسته. |
| 🟠 پرخطر | `admin_backdoor` | با `ExecuteCommand` دسترسی ACE یا ادمین اضافه می‌کنه. |
| 🟠 پرخطر | `hidden_string` | متن کدگذاری‌شده‌ای که وقتی باز می‌شه دستور، آدرس یا رمزه. |
| 🟠 پرخطر | `os_exec` | `os.execute`، `io.popen`، `child_process`. |
| 🟠 پرخطر | `disguised_entry` | فایل عکس/فونت/متن که تو `fxmanifest` به‌عنوان اسکریپت لود شده. |
| 🟡 متوسط | `exec_dynamic` | `load`، `loadstring`، `eval`، `new Function`، `vm.runIn*`. |
| 🟡 متوسط | `secret_read` | به رمز RCON، کلید لایسنس یا رشته‌ی اتصال دیتابیس دست می‌زنه. |
| 🟡 متوسط | `blob` | یه رشته‌ی کدگذاری‌شده‌ی خیلی بلند (بالای ۶۰۰ کاراکتر). |
| 🔵 کم‌خطر | `unknown_http` | درخواست HTTP به دامنه‌ای خارج از فهرست شناخته‌شده‌ها. |

## ⚠️ محدودیت‌ها

- فقط تحلیل ایستاست؛ **«چیزی پیدا نشد» یعنی «صددرصد امنه» نیست** و بعضی موارد ممکنه false positive باشن.
- اسکن نمی‌شه (ولی تو برنامه فهرست می‌شه): bytecode لوا، فایل‌های رمزشده‌ی Escrow (`FXAP`)، فایل‌های بزرگ‌تر از ۵ مگابایت،
  symlinkها و پوشه‌های `node_modules` و `.git`.
- فقط فایل‌های `.lua`، `.js`، `.cjs`، `.mjs` (و فایل‌هایی که manifest جاشون زده به‌جای اسکریپت) بررسی می‌شن.

## 🔐 حریم خصوصی

Unique Scanner هیچ اطلاعاتی از تو، سرورت یا نتایج اسکن جمع نمی‌کنه و نمی‌فرسته.
تنها درخواست شبکه یه **بررسی اختیاری نسخه‌ی جدید** هست: یه `GET` ساده برای گرفتن اطلاعات آخرین Release از API گیت‌هاب.
اگه آفلاین باشی، اسکن دقیقاً مثل قبل کار می‌کنه.

## 🧑‍💻 ساخت از روی سورس

نیاز به [Node.js](https://nodejs.org) (نسخه‌ی LTS) داره.

```bash
git clone https://github.com/ArshiaRahnama/Unique_Scanner.git
cd Unique_Scanner
npm install
npm start            # اجرا در حالت توسعه
npm run pack:win     # ساخت پکیج ویندوز x64 داخل ./dist
```

## 🤝 مشارکت

Issue و Pull Request خوش‌اومده — [CONTRIBUTING.md](CONTRIBUTING.md) رو ببین.
اگه آسیب‌پذیری پیدا کردی اول [SECURITY.md](SECURITY.md) رو بخون.

## 📜 لایسنس

Unique Scanner **رایگان و اوپن‌سورس** و تحت **GNU AGPL-3.0** هست — فایل [LICENSE](LICENSE).

شرایط تکمیلی طبق بند ۷ (فایل [NOTICE.md](NOTICE.md)): می‌تونی ازش استفاده کنی، بخونیش، تغییرش بدی و به اشتراک بذاریش، ولی باید
**نام سازنده رو نگه داری**، **اون رو کار خودت معرفی نکنی**، **نسخه‌های تغییریافته رو مشخص کنی**،
**نام و لوگوی «Unique Scanner» رو برای فورک استفاده نکنی** و **تغییراتت رو با همین لایسنس و سورس کامل منتشر کنی**.

```
Unique Scanner — Copyright © 2026 Arshia Rahnama
```

</div>

<div align="center">

Developed by **[Arshia Rahnama](https://github.com/ArshiaRahnama)** · [arshiahub.ir/Scanner](https://arshiahub.ir/Scanner)

</div>
