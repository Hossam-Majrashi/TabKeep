<div align="center">
  <img src="assets/icon.svg" alt="TabKeep Icon" width="84" height="84" />
  <h1>TabKeep</h1>
  <p dir="rtl">
    <strong>إضافة متصفح خفيفة وبسيطة لحفظ التبويبات وتنظيمها في مجموعات، مع الحفظ التلقائي واستعادتها بنقرة واحدة.</strong>
  </p>
  <p>
    <strong>Lightweight, privacy-first browser extension to save, auto-recover, organize, and restore tab groups in one click.</strong>
  </p>
  <br />
  <img src="https://raw.githubusercontent.com/Hossam-Majrashi/TabKeep/main/assets/Screenshot.png?v=2" alt="TabKeep Screenshot" width="360" />
</div>

---

<div dir="rtl">

## العربية

### نبذة عن المشروع

**TabKeep** إضافة متصفح بسيطة وسريعة مبنية بتقنيات **WXT** و **React** و **TypeScript** و **Tailwind CSS**، لحفظ التبويبات المفتوحة في مجموعات وتنظيمها وإعادة فتحها بنقرة واحدة، مع حفظ محلي دائم دون الحاجة لحساب أو استهلاك لموارد المتصفح.

### الوظائف الأساسية

- **حفظ التبويبات (Save Tabs):** حفظ جميع التبويبات المفتوحة في النافذة الحالية داخل مجموعة.
- **إنشاء المجموعات (Create Groups):** إنشاء مجموعات بأسماء مخصصة وإضافة الروابط إليها.
- **الاستعادة بنقرة واحدة (Restore Tabs):** إعادة فتح جميع تبويبات المجموعة دفعة واحدة، أو فتح أي رابط منفرداً.
- **الحفظ التلقائي والاسترداد عند الإغلاق المفاجئ (Auto Save):** متابعة الجلسة المفتوحة وحفظها محلياً باستمرار بحيث تُحفظ التبويبات تلقائياً مع تاريخها ووقتها عند إغلاق المتصفح فجأة أو إغلاقه عدة مرات وتظهر تحت بعضها بدون حد.
- **تعديل وحذف المجموعات (Edit & Delete Groups):** تعديل أسماء المجموعات وعناوين الروابط وروابطها، أو حذفها بتأكيد سريع.
- **البحث الفوري (Search):** البحث عن المجموعات المحفوظة عبر اسم المجموعة أو عنوان التبويب أو الرابط.
- **الوضع الداكن والفاتح:** دعم الوضع التلقائي للنظام، والوضع الفاتح، والوضع الداكن.
- **واجهة ثنائية اللغة (عربي / إنجليزي):** زر تبديل مباشر بين العربية (`RTL`) والإنجليزية (`LTR`).
- **تخزين محلي 100%:** جميع البيانات تُخزَّن محلياً عبر `Browser Storage API` دون أي حسابات أو إرسال بيانات خارج الجهاز.

### المتصفحات المدعومة

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Brave
- Opera

### التطوير والبناء

```bash
# تثبيت الحزم
pnpm install

# التشغيل في وضع التطوير (Chromium / Firefox)
pnpm dev
pnpm dev:firefox

# فحص الأنواع وتشغيل الاختبارات
pnpm compile
pnpm test

# بناء نسخ الإنتاج
pnpm build
pnpm build:firefox

# توليد حزم التوزيع (.zip)
pnpm zip
pnpm zip:firefox
```

</div>

---

## English

### Overview

**TabKeep** is a fast, minimal cross-browser extension built with **WXT**, **React**, **TypeScript**, and **Tailwind CSS**. It lets you save open tabs into groups, keep active sessions safe even if the browser closes unexpectedly, and restore everything with a single click—without accounts, tracking, or background bloat.

### Features

- **Save Tabs:** Save all open web tabs in the current window into a named or auto-named group.
- **Create Groups:** Create custom groups and add links manually at any time.
- **One-Click Restore:** Reopen all tabs in a group with one click, or click any individual link to open it.
- **Auto Save & Crash Recovery:** Continuously snapshots your active session in `browser.storage.local` so tabs are automatically recovered with their exact date and time after unexpected browser closures or restarts—stacking past sessions without limit.
- **Edit & Delete Groups:** Rename groups, edit link titles/URLs, add or remove links, and delete groups safely.
- **Instant Search:** Filter saved groups by group name, tab title, or URL.
- **Dark & Light Mode:** Supports System, Light, and Dark themes.
- **Bilingual UI (EN / AR):** Switch seamlessly between English (LTR) and Arabic (RTL).
- **100% Local & Private:** All data stays locally in the Browser Storage API with zero accounts or external network requests.

### Supported Browsers

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Brave
- Opera

### Development & Build

```bash
# Install dependencies
pnpm install

# Run in development mode (Chromium / Firefox)
pnpm dev
pnpm dev:firefox

# Typecheck & run tests
pnpm compile
pnpm test

# Build production packages
pnpm build
pnpm build:firefox

# Create distributable .zip packages
pnpm zip
pnpm zip:firefox
```

---

## المطور / Developer

- **الاسم / Name:** حسام حسن مجرشي — Hossam Hassan Majrashi
- **البريد / Email:** [Hossam.Majrashi@gmail.com](mailto:Hossam.Majrashi@gmail.com)
- **الموقع / Website:** [https://hossam-majrashi.github.io/Works/](https://hossam-majrashi.github.io/Works/)

## License

[MIT License](LICENSE)
