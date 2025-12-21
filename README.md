# 🎡 گردونه شانس (Lucky Wheel) — آماده برای Cloudflare Pages

این پروژه با **Vite + React + TypeScript + TailwindCSS** ساخته شده و فونت **Vazirmatn** روی کل UI و متن‌های داخل Canvas اعمال شده است.

## اجرای محلی
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## دیپلوی روی Cloudflare Pages (خودکار با Git)
1) پروژه را روی GitHub قرار بده:
```bash
git init
git add .
git commit -m "lucky wheel"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

2) در Cloudflare Dashboard:
- Workers & Pages → Create application → Pages → Import from Git
- Repository را انتخاب کن
- Build Settings:
  - Build command: `npm run build`
  - Build output directory: `dist`

3) Save & Deploy

هر بار که `git push` کنی، Cloudflare اتومات build و deploy می‌کند.

## دیپلوی با GitHub Actions (اختیاری)
فایل workflow آماده داخل:
`.github/workflows/pages-deploy.yml`

نیاز به این secrets در GitHub دارد:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

و همچنین باید `project-name` را در workflow تغییر بدهی.
