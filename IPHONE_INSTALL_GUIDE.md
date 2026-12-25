# PolVyapara — iPhone Install Guide (App Store නොමැතිව පරිගණකයෙන් Install කිරීම)

මෙම project එක **Capacitor iOS** (`ios/` Xcode project + Swift Package Manager) සහ GitHub Actions `.ipa` builder සමඟ සම්පූර්ණයෙන්ම සූදානම් කර ඇත. App Store හි publish නොකර ඔබේ පරිගණකයෙන් කෙලින්ම iPhone එකට install කළ හැක.

---

## ක්‍රමය 1: ඔබ ළඟ Windows පරිගණකයක් ඇති නම් (Sideloadly / AltStore මගින් `.ipa` Install කිරීම)

Windows පරිගණකයකින් Xcode run කළ නොහැකි නිසා, නොමිලේ ඇති **GitHub Actions** මගින් `.ipa` ගොනුව සාදා Windows PC එකෙන් iPhone එකට USB cable එකෙන් දැමිය හැක:

1. **GitHub වෙත Upload කරන්න:**
   - AI Studio වෙතින් මෙම project එක **Download / Export** කර ඔබේ GitHub account එකේ (Private හෝ Public) repository එකකට upload/push කරන්න.
2. **`.ipa` ගොනුව Build කර Download කරන්න:**
   - GitHub repo එකේ **Actions** tab එකට ගොස් **"Build Unsigned iOS IPA (For Sideloading)"** තෝරා **Run workflow** ක්ලික් කරන්න.
   - මිනිත්තු 3–5 කින් **Artifacts** යටතේ **`PolVyapara-unsigned-ipa`** (`.ipa` ගොනුව) download කරගන්න.
3. **Windows PC එකෙන් iPhone එකට Install කරන්න:**
   - Windows PC එකේ **Sideloadly** (https://sideloadly.io) හෝ **AltStore** install කරන්න.
   - iPhone එක USB cable එකෙන් PC එකට සම්බන්ධ කර **Trust This Computer** ඔබන්න.
   - Sideloadly විවෘත කර **`PolVyapara-unsigned.ipa`** ගොනුව drag & drop කර, ඔබේ සාමාන්‍ය Apple ID එක ලබා දී **Start** ක්ලික් කරන්න.
4. **iPhone හි Trust කරන්න:**
   - iPhone එකේ **Settings → General → VPN & Device Management** වෙත ගොස් ඔබේ Apple ID email එක select කර **Trust** ක්ලික් කරන්න.
   - දැන් iPhone Home Screen හි **PolVyapara** app එක විවෘත කර භාවිතා කළ හැක!

*(සටහන: Free Apple ID එකකින් sideload කරන apps සෑම දින 7 කට වරක් නැවත sign/refresh කළ යුතුය — AltStore භාවිතා කළහොත් Wi-Fi හරහා ඉබේම refresh වේ.)*

---

## ක්‍රමය 2: ඔබ ළඟ Mac (macOS) පරිගණකයක් ඇති නම් (Xcode මගින් කෙලින්ම)

1. Project folder එකේ Terminal විවෘත කර:
   ```bash
   npm install
   npm run ios:sync
   npm run ios:open
   ```
2. Xcode විවෘත වූ පසු වම් පස **App** project → **Signing & Capabilities** වෙත ගොස් **Team** ලෙස ඔබේ සාමාන්‍ය **Apple ID (Personal Team)** තෝරන්න (මුදල් ගෙවන Developer account අවශ්‍ය නැත).
3. iPhone එක USB cable එකෙන් Mac එකට සම්බන්ධ කර ඉහළින් ඔබේ iPhone එක select කර **Run (▶)** ක්ලික් කරන්න.
4. iPhone එකේ **Settings → General → VPN & Device Management → Trust** කළ පසු app එක වැඩ කරයි.
