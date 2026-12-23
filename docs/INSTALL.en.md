# Installing and updating WikiPoi

**For version 0.39.0-beta · 23 December 2026 · English** · [Nederlandse versie](INSTALLEREN.md)

WikiPoi is **not** in the Google Play Store. You install the app as an **APK file** from GitHub. That is
safe, but Android asks a few extra questions. This page takes you through them step by step.

No Android phone? See [No Android?](#no-android-use-the-web-version).

## What do you need?

- An Android phone with **Android 7.0 or newer**.
- At least **100 MB** of free space (the app itself is smaller; the rest is for texts and your own mp3
  files).
- Internet for downloading and for preparing a trip.

## First installation

1. On your phone, open the releases page: https://github.com/berkelblik/WikiPoi/releases
2. Choose the top (newest) version. Under **Assets**, tap the file **`WikiPoi-…-release.apk`**. Your
   browser may warn that the file could be harmful: choose **Download anyway**.
3. Open the downloaded file (from the browser's notification, or via **Files → Downloads**).
4. Android asks whether you want to allow **apps from this source** ("Install unknown apps"). Tap
   **Settings**, switch it **on** for your browser (or file manager) and go back.
5. Tap **Install**. Do you get a warning from Google Play Protect? See
   [below](#warning-from-google-play-protect).
6. Tap **Open**. On first start a welcome message appears; tap **Got it**.
7. Allow **location** when WikiPoi asks for it (needed for step 8 "On the way"). Choose **Precise** and
   **While using the app**; that is also enough for a trip with the screen off.
8. On your first trip, also allow **notifications**. WikiPoi then shows a permanent notification while the trip is
   running, and a notification with a bicycle bell at each POI when the screen is off.

**Xiaomi / Poco / Redmi**: in the app settings for WikiPoi, set battery saver to **No restrictions**; otherwise
the phone may stop WikiPoi when the screen is off.

Tip: you can switch "Install unknown apps" for your browser off again afterwards. Android will ask again
with the next update.

## Warning from Google Play Protect

Because WikiPoi does not come from the Play Store, Google Play Protect may show a message such as **"App
blocked to protect your device"**, **"Unsafe app blocked"** or **"App not scanned"**. This only means that
Google does not know the app, not that anything is wrong with it.

- Tap **More details** (or the arrow) and then **Install anyway**.
- If Play Protect offers to **scan** the app, that is fine; then choose **Install**.

**Xiaomi / Poco / Redmi (HyperOS, MIUI)**: the phone may show its own security check, sometimes with a
few seconds' wait or a request to sign in with a Xiaomi account. Wait until the button becomes active and
tap **Continue** / **Install**.

## Updating to a new version

- WikiPoi can tell you itself that a new version is available ("Version … is available"). You switch this
  on or off in **⚙ Settings → Updates**. You always update yourself.
- Download the new APK as for the first installation (steps 1–3) and install it **over the old one**.
  Do **not** uninstall the old app first.
- Why not? **Uninstalling deletes all saved data**: your **keys** for DeepL and ElevenLabs, your
  **settings**, saved **translations**, generated **voices** and your **own mp3 files**.
- Android then asks "Do you want to update this app?": tap **Update** (or **Install**).
- The new version must have a **higher version number** than the installed one. You can see which
  version you have under **ⓘ About WikiPoi**.

### "App not installed"?

Do **not** uninstall the old app, but report it to the maker (via
[GitHub](https://github.com/berkelblik/WikiPoi/issues)). Possible causes:

- the new APK has a **lower or equal** version number;
- the APK is **signed differently** (e.g. not from the official releases page);
- there is not enough free space.

## Uninstalling

Android settings → **Apps** → **WikiPoi** → **Uninstall**. This also removes all your settings, the
keys for DeepL and ElevenLabs, translations, generated voices and own mp3 files.

## No Android? Use the web version

On an iPhone, iPad or computer you can use the **web version**: https://wikipoi.europoi.nl. Nothing
needs to be installed. There are limitations, though: no trip with the screen off, no offline mp3
files and no DeepL or ElevenLabs. You can add the web version to your home screen via the browser's share menu ("Add to Home
Screen").

## For advanced users: is the APK genuine?

All official WikiPoi APKs are signed with the same certificate. Its fingerprint (SHA-256) is:

```
1376d56dbed3c03480574a753e1ba1561f52ae239af5650d77f856a60c55e3ff
```

You can check this on a computer with the Android SDK: `apksigner verify --print-certs WikiPoi-…-release.apk`
(the line "certificate SHA-256 digest" must match). When updating, Android itself also checks that the
new APK is signed with the same certificate.

---

More about using the app: the [user guide](HANDLEIDING.md) (in Dutch). About privacy: the
[privacy statement](PRIVACY.en.md).
