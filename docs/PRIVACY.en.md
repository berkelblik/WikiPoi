# WikiPoi privacy statement

**For version 0.33.0-beta · 8 December 2026 · English** · [Nederlandse versie](PRIVACY.md)

## In short

- WikiPoi has **no account, no server of its own, no statistics and no advertising**.
- Your **location, track and log stay on your device**. Nothing leaves it unless you tap **"Share"**
  yourself.
- To show points of interest, texts, photos and the map, WikiPoi requests data from a number of public
  services (see below). They see **your IP address** and the **area** you are asking about, but not who
  you are and not where you are at that moment.
- The maker of WikiPoi receives **no** data from you, unless you send something yourself (e.g. a shared
  log or an issue on GitHub).

## Services WikiPoi uses

| Service | When | What is sent | Privacy policy |
|---|---|---|---|
| **Wikidata** and **Wikipedia** (Wikimedia) | step 4 (search) and step 6 (summaries) | the area of your route (coordinates), the requested articles, your IP address | [Wikimedia](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy) |
| **Wikimedia Commons** | photos of POIs | which photo, your IP address | [Wikimedia](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy) |
| **OpenStreetMap / Overpass** (Private.coffee, overpass-api.de) | only with "Also search OpenStreetMap" (step 3) | the area of your route, your IP address | — |
| **OpenStreetMap map tiles** | when you view the map | which part of the map you view, your IP address | [OSM Foundation](https://osmfoundation.org/wiki/Privacy_Policy) |
| **Esri map tiles** (aerial imagery, "SAT") | when you choose the satellite map | which part of the map you view, your IP address | [Esri](https://www.esri.com/en-us/privacy/overview) |
| **DeepL** | only in the app, with your own DeepL key and DeepL switched on | the Wikipedia texts to be translated and your key; **not** your location | [DeepL](https://www.deepl.com/privacy) |
| **ElevenLabs** (since 0.33.0-beta) | only in the app, with your own ElevenLabs key, when you tap "Create voice" in step 6; at Check a short test sentence ("Hallo, WikiPoi.") and, at Check and in step 6, also the question how much credit you have left | the name and summary of the POIs and your key; **not** your location | [ElevenLabs](https://elevenlabs.io/privacy-policy) |
| **GitHub** (update check) | only in the app; can be switched off in Settings | only the question which versions exist, your IP address | [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) |
| **Links from your own CSV** (e.g. Dropbox) | when WikiPoi downloads the mp3 files | the link you entered yourself, your IP address | that service's |
| **GitHub Pages** | web version only: when you open the page | your IP address (as with any website) | [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) |

The Android app identifies itself to these services as "WikiPoi", with a link to the app's GitHub page (since
0.39.1-beta; OpenStreetMap asks for this). No name, e-mail address or number of yours or your phone is sent.

On the road (step 8) WikiPoi uses the texts it has already fetched; your current position is **not sent
anywhere**. Only the map fetches new tiles on the road when you look at it.

## What stays on your device

WikiPoi stores on your device (in the app, or in the browser for the web version):

- your **settings** (language, reading language, type of voice and chosen voice per language, mode of transport, etc.);
- your **DeepL key** (stored separately; never included in the log or an export) and the **saved
  translations**;
- your **ElevenLabs key and voice ID** (stored separately; the key is never included in the log or an
  export) and the **created voices** (mp3 files, since 0.33.0-beta; can be deleted in Settings);
- your **own POIs and mp3 files** (stored offline);
- the **track** and the **log** of your last trip;
- in the app, since 0.32.0-beta: **reduced photos** of the POIs of your current trip (for the notification
  per POI; deleted when the next trip starts). They come from Wikimedia, like the photos on the screen.

Your location is only used **while a route is running**. Since 0.31.0-beta this always continues in the app
with the screen off or another app in front (**Background GPS**); you then always see the permanent
notification "WikiPoi is following your route" until you stop the route. Your location stays on your phone.
WikiPoi does not ask for permission to use your location in the background (it works with a visible
notification).

**Notifications** (since 0.30.1-beta): when WikiPoi is not visible, the POI being
read aloud gets a notification with the bicycle bell, its name, the clock direction and the distance. The
notification is created by your phone itself; nothing is sent anywhere. It may also be visible on the
**lock screen** (adjustable in Android: Settings → Notifications).

## Android permissions

| Permission | Used for |
|---|---|
| Location (precise) | knowing where you are, so WikiPoi reads aloud at the right moment (only while a route is running, also with the screen off) |
| Internet | requesting data from the services above |
| Notifications | the permanent notification during a trip and the notification per POI |

## Sharing

With **"Share log"** or **"Save track (GPX)"** you choose yourself who or which app receives it. Note: the
log and the track contain your **route and positions** of the last trip (the log also the battery level). Only share them with people you
trust, for example the maker when you want to report a problem.

## Web version

The web version (https://wikipoi.europoi.nl) works largely the same, with these differences:

- the page is hosted on **GitHub Pages**; GitHub sees your IP address;
- your location comes from the **browser**, which asks for permission itself;
- data is stored in **this browser**;
- there is **no update check**, **no DeepL** (the web version then shows the text without
  translation) and **no ElevenLabs**;
- the log is **downloaded** instead of shared;
- mp3 files are **not** stored offline.

## Deleting everything

- **App**: Android settings → Apps → WikiPoi → Storage → **Clear data** (or uninstall the app). This also
  deletes the DeepL and ElevenLabs keys, the translations, the created voices and your own mp3 files.
- **Web version**: clear the **site data** of wikipoi.europoi.nl in your browser.

The services above may keep their own log files (with your IP address) for some time; their own privacy
policy applies to that.

## Contact

Questions or remarks about privacy? Open an issue on [GitHub](https://github.com/berkelblik/WikiPoi/issues).
Do **not** include personal data, keys or logs: an issue is public.

## Changes

If anything changes in what WikiPoi does with data, this statement will be updated (version and date at
the top). Previous versions are in the history of this file on GitHub.
