# PolVyapara — Android Studio `.apk` Build Guide (Capacitor)

මෙම project එක **Capacitor + Android Studio** මගින් සෘජුවම `.apk` ගොනුවක් ලෙස Build කරගැනීමට සම්පූර්ණයෙන්ම සූදානම් කර ඇත (`android/` folder එක සහ `capacitor.config.ts` දැනටමත් සකසා ඇත).

## අවශ්‍ය මෘදුකාංග (Prerequisites)
1. **Node.js** (v20 හෝ ඊට වැඩි)
2. **Android Studio** (Android SDK + JDK 17/21 ඇතුළත්ව)

---

## `.apk` ගොනුව Build කරන පියවර

### පියවර 1: Project එක Download කර Dependencies ස්ථාපනය කරන්න
AI Studio වෙතින් මෙම project එක **Download / Export** කර extract කරගන්න. ඉන්පසු එම folder එක තුළ Terminal / Command Prompt විවෘත කර:

```bash
npm install
npm run android:sync
```

*(මෙමගින් React/Vite web app එක build කර `android/` project එක සමඟ sync කරයි.)*

### පියවර 2: Android Studio හි `android/` Folder එක විවෘත කරන්න
```bash
npm run android:open
```
නැතහොත් **Android Studio** open කර **Open** ක්ලික් කර මෙම project එක ඇතුළේ ඇති **`android`** folder එක තෝරන්න. Gradle sync අවසන් වන තෙක් මිනිත්තු කිහිපයක් රැඳී සිටින්න.

### පියවර 3: `.apk` ගොනුව Build කරන්න
- **පරීක්ෂණ / පුද්ගලික භාවිතය සඳහා (Debug APK):**
  1. Android Studio ඉහළ මෙනුවෙන් **Build → Build Bundle(s) / APK(s) → Build APK(s)** ක්ලික් කරන්න.
  2. Build අවසන් වූ පසු දකුණු පහළින් පෙන්වන **locate** ක්ලික් කරන්න.
  3. ඔබේ `.apk` ගොනුව මෙහි ඇත:
     `android/app/build/outputs/apk/debug/app-debug.apk`

- **Play Store හෝ අන් අයට බෙදා හැරීම සඳහා (Signed Release APK):**
  1. **Build → Generate Signed Bundle / APK...** තෝරන්න.
  2. **APK** තෝරා **Next** ක්ලික් කරන්න.
  3. Keystore ගොනුවක් සාදා (`Create new...`) Release build එක සම්පූර්ණ කරන්න.
  4. Release `.apk` ගොනුව මෙහි සෑදේ:
     `android/app/build/outputs/apk/release/app-release.apk`

---

## වැදගත් විස්තර
- **App Name:** `PolVyapara`
- **Package ID:** `com.sandunarangalla.polvyapara`
- **Icons & Splash Screens:** `android/app/src/main/res/` තුළ PolVyapara අයිකන සහ splash screen දැනටමත් සකසා ඇත.
- **Code වෙනස් කළ පසු:** `src/` හි යම් වෙනසක් කළහොත් නැවත APK build කිරීමට පෙර `npm run android:sync` run කරන්න.
