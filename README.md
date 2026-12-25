# PolVyapara — Coconut Business Ledger

Bilingual (**Sinhala & English**) coconut wholesale business ledger built with **React**, **Vite**, **Tailwind CSS**, **PWA**, and **Capacitor** (Android & iOS).

Made by Sandun Arangalla.

## Features

- **Dashboard**: Total sales revenue, purchases, expenses (transport & worker split), net profit/loss & margin, coconut stock balance, daily cashflow chart, unit price benchmarks, and **monthly profit** chart & breakdown table with year filter and CSV export.
- **Purchases (`Miladiganim`)**: Track supplier/estate, quantity, price per coconut, editable total, and notes.
- **Sales (`Wikinim`)**: Inline entry form with dynamic price tiers, per-tier **Paid / Unpaid** payment tracking, and CSV export.
- **Expenses (`Wiyadam`)**: Separate tabs for **Transport** and **Worker** expenses.
- **Offline-first + Backup**: Saves instantly to `localStorage`, supports JSON backup export/import, and optional Google Drive sync (`pol-business-ledger.json`).
- **Mobile Ready**: Installable PWA (Android & iOS), plus preconfigured Capacitor `android/` and `ios/` projects.

## Local Development

Requires **Node.js >= 22**.

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Mobile Builds

- **Android APK (Capacitor + Android Studio)**: See [`ANDROID_APK_GUIDE.md`](./ANDROID_APK_GUIDE.md).
  ```bash
  npm run android:sync
  npm run android:open
  ```
- **iOS Unsigned IPA (GitHub Actions / Sideloading or Xcode)**: See [`IPHONE_INSTALL_GUIDE.md`](./IPHONE_INSTALL_GUIDE.md).
  - Go to **Actions → Build Unsigned iOS IPA (For Sideloading) → Run workflow** to generate `PolVyapara-unsigned.ipa` (uses Node.js 22 and macOS runner).
  - Or on macOS:
    ```bash
    npm run ios:sync
    npm run ios:open
    ```

## Notes

- `.env*` files (except `.env.example`), `node_modules/`, `dist/`, `dev-dist/`, and `build/` are ignored via `.gitignore`.
- `firebase-applet-config.json` contains only public client-side Firebase configuration required for Google Sign-In / Drive sync.
