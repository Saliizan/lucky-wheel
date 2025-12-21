# 🎡 گردونه شانس (Lucky Wheel) — آماده برای Cloudflare Pages

یک گردونه شانس مدرن با **React + TypeScript + Vite + TailwindCSS**  
✅ فونت **Vazirmatn (وزیرمتن)** روی کل رابط کاربری **و متن‌های داخل Canvas** اعمال شده است.  
✅ ورودی اسامی (هر خط یک نام)  
✅ نمایش نتیجه قرعه‌کشی + نمایش تعداد دفعات انتخاب‌شدن هر اسم

---

## 🧰 پیش‌نیازها
قبل از شروع مطمئن شو این‌ها نصب هستند:

- ✅ **Node.js** (پیشنهاد: نسخه 18 یا 20)
- ✅ **Git**
- ✅ یک اکانت **GitHub**
- ✅ یک اکانت **Cloudflare**

---

## 📦 1) نصب و اجرای پروژه روی سیستم (Local)

### 1️⃣ استخراج پروژه
📁 فایل ZIP را Extract کن و وارد پوشه پروژه شو.

### 2️⃣ نصب وابستگی‌ها
در ترمینال داخل پوشه پروژه اجرا کن:
```bash
npm install
````

### 3️⃣ اجرای پروژه

```bash
npm run dev
```

🌐 حالا مرورگر را باز کن و آدرس نمایش داده‌شده در ترمینال (معمولاً `http://localhost:5173`) را ببین.

---

## 🏗️ 2) گرفتن خروجی Build (برای انتشار)

برای ساخت نسخه نهایی:

```bash
npm run build
```

برای تست نسخه build روی سیستم:

```bash
npm run preview
```

📌 خروجی نهایی داخل پوشه `dist/` ساخته می‌شود.

---

## ☁️ 3) دیپلوی خودکار روی Cloudflare Pages (روش پیشنهادی: اتصال به GitHub)

### 1️⃣ ساخت ریپوی GitHub

🟦 داخل GitHub یک Repository جدید بساز (مثلاً: `lucky-wheel`)

### 2️⃣ اتصال پروژه به GitHub

داخل پوشه پروژه:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

✅ اگر موقع `git push` با خطای `fetch first` روبه‌رو شدی:

```bash
git pull origin main --rebase
git push -u origin main
```

---

### 3️⃣ ساخت پروژه در Cloudflare Pages

🟧 وارد Cloudflare شو و مسیر زیر را برو:

📌 **Workers & Pages** → **Create application** → **Pages** → **Import an existing Git repository**

سپس:

* 🔗 ریپوی GitHub خودت را انتخاب کن
* ⚙️ تنظیمات Build را اینطور بگذار:

✅ **Build command**

```txt
npm run build
```

✅ **Build output directory**

```txt
dist
```

بعد روی **Save and Deploy** کلیک کن. 🚀

---

### 4️⃣ لینک سایت

پس از Deploy موفق، Cloudflare یک لینک شبیه زیر می‌دهد:
🔗 `https://your-project.pages.dev`

🎉 هر بار که `git push` انجام بدهی، Cloudflare خودش **اتوماتیک build و deploy** می‌کند.

---

## 🤖 4) دیپلوی با GitHub Actions (اختیاری)

اگر می‌خواهی Deploy از طریق GitHub Actions انجام شود:

📁 فایل آماده موجود است:
`.github/workflows/pages-deploy.yml`

### 1️⃣ ساخت Secret ها در GitHub

در GitHub Repo برو به:
⚙️ **Settings → Secrets and variables → Actions → New repository secret**

این دو مورد را بساز:

* 🔐 `CLOUDFLARE_API_TOKEN`
* 🆔 `CLOUDFLARE_ACCOUNT_ID`

### 2️⃣ تنظیم نام پروژه Cloudflare Pages

در فایل workflow این قسمت را تغییر بده:

```yaml
command: pages deploy dist --project-name=YOUR_CLOUDFLARE_PAGES_PROJECT_NAME
```

✅ بعد از هر push روی branch `main`، اتومات Deploy انجام می‌شود. 🚀

---

## 🧾 نکات کاربردی

* 🧑‍🤝‍🧑 اسامی تکراری به عنوان **یک نفر** حساب می‌شوند.
* 🎯 هر بار انتخاب، تعداد دفعات انتخاب‌شدن آن اسم در لیست آمار **افزایش** پیدا می‌کند.
* 🔄 دکمه «ریست شمارنده‌ها» همه آمار را صفر می‌کند.

---

## ✨ پیشنهاد برای نسخه بعدی (اگر خواستی)

اگر بگی، می‌تونم این قابلیت‌ها را هم اضافه کنم:

* 💾 ذخیره آمار در `localStorage` (بعد از رفرش پاک نشود)
* ⚖️ وزن‌دهی شانس افراد (مثلاً علی شانسش 2 برابر باشد)
* 🧹 حذف برنده بعد از انتخاب (برای قرعه‌کشی مرحله‌ای)
* 🎉 افکت confetti و 🔊 صدای چرخش

---

## 📄 لایسنس

برای استفاده شخصی/تجاری آزاد است (در صورت نیاز می‌تونیم MIT هم اضافه کنیم).

```

اگر دوست داری، بگو کدوم حالت را می‌خواهی تا من README را دقیقاً مطابق همان تنظیم کنم:
- فقط دیپلوی با Cloudflare Pages (Git Integration)  
- یا فقط GitHub Actions  
- یا هر دو (همین حالت فعلی)
::contentReference[oaicite:0]{index=0}
```
