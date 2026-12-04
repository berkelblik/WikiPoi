package nl.berkelblik.wikipoi;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Eigen geluid van WikiPoi (0.30.7-beta).
 *
 * M9a: een mp3 van een eigen POI afspelen met Android's MediaPlayer, zodat hij ook
 * klinkt als WikiPoi niet zichtbaar is (HTML-audio in de WebView ligt dan stil).
 * speel({ src }) wacht tot de mp3 is afgelopen en geeft dan { gestart, einde, fout }.
 * De wachttijd tot de start (7 s) en de veiligheidsgrens na de duur lopen hier, op de
 * hoofdthread van Android: de timers van de WebView staan op de achtergrond stil.
 *
 * M4a: focusAan() vraagt Android om andere geluiden (muziek) zachter te zetten zolang
 * WikiPoi iets laat horen (zoals een navigatie-app); focusUit() geeft dat weer vrij.
 */
@CapacitorPlugin(name = "WikiPoiAudio")
public class WikiPoiAudioPlugin extends Plugin {

    private static final long START_MS = 7000;
    private static final long MARGE_MS = 15000;
    private static final String BESTAND_PREFIX = "/_capacitor_file_";

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer speler = null;
    private PluginCall lopend = null;
    private boolean gestart = false;
    private Runnable grens = null;

    private AudioFocusRequest focusVerzoek = null;
    private boolean focusActief = false;
    private final AudioManager.OnAudioFocusChangeListener focusLuisteraar = (verandering) -> {};

    private AudioManager audioManager() {
        return (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
    }

    /** Capacitor-adres (http://localhost/_capacitor_file_/…) of file:// → pad; http(s) blijft. */
    static String bron(String src) {
        if (src == null) return "";
        int i = src.indexOf(BESTAND_PREFIX);
        if (i >= 0) return Uri.decode(src.substring(i + BESTAND_PREFIX.length()));
        if (src.startsWith("file://")) return Uri.decode(src.substring("file://".length()));
        return src;
    }

    @PluginMethod
    public void speel(PluginCall call) {
        String src = call.getString("src", "");
        handler.post(() -> {
            afronden(true, "gestopt (volgende mp3)", null);
            lopend = call;
            gestart = false;
            try {
                MediaPlayer mp = new MediaPlayer();
                speler = mp;
                mp.setAudioAttributes(
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                );
                // Telefoon niet laten inslapen tijdens de mp3 (scherm uit). WAKE_LOCK staat al in
                // de app (via de meldingen-plugin), zie ook AndroidManifest.xml.
                mp.setWakeMode(getContext(), PowerManager.PARTIAL_WAKE_LOCK);
                mp.setDataSource(bron(src));
                mp.setOnPreparedListener((p) -> {
                    if (speler != p) return;
                    try {
                        p.start();
                        gestart = true;
                        // Veiligheidsgrens na de duur; onbekende duur (stream): geen grens.
                        if (p.getDuration() > 0) zetGrens(p.getDuration() + MARGE_MS, "tijdgrens");
                        else if (grens != null) {
                            handler.removeCallbacks(grens);
                            grens = null;
                        }
                        JSObject start = new JSObject();
                        start.put("duurMs", p.getDuration());
                        notifyListeners("start", start);
                    } catch (Exception e) {
                        afronden(false, null, "start: " + e.getMessage());
                    }
                });
                mp.setOnCompletionListener((p) -> {
                    if (speler == p) afronden(true, "einde", null);
                });
                mp.setOnErrorListener((p, what, extra) -> {
                    if (speler == p) {
                        String soort = gestart ? "onderbroken" : "laadfout";
                        afronden(gestart, null, soort + " (" + what + "/" + extra + ")");
                    }
                    return true;
                });
                zetGrens(START_MS, null);
                mp.prepareAsync();
            } catch (Exception e) {
                afronden(false, null, e.getMessage());
            }
        });
    }

    // Grens: zonder einde-tekst = "begon niet binnen 7 s" (alleen als nog niet gestart).
    private void zetGrens(long ms, String eindeTekst) {
        if (grens != null) handler.removeCallbacks(grens);
        grens = () -> {
            grens = null;
            if (eindeTekst != null) afronden(true, eindeTekst, null);
            else if (!gestart) afronden(false, null, "begon niet binnen " + (START_MS / 1000) + " s");
        };
        handler.postDelayed(grens, ms);
    }

    // Speler opruimen en het lopende verzoek beantwoorden (hoogstens één keer).
    private void afronden(boolean gelukt, String einde, String fout) {
        if (grens != null) handler.removeCallbacks(grens);
        grens = null;
        MediaPlayer mp = speler;
        speler = null;
        if (mp != null) {
            try {
                mp.stop();
            } catch (Exception ignored) {
                // Nog niet gestart: niets aan de hand.
            }
            mp.release();
        }
        PluginCall call = lopend;
        lopend = null;
        if (call == null) return;
        JSObject uit = new JSObject();
        uit.put("gestart", gelukt);
        if (einde != null) uit.put("einde", einde);
        if (fout != null) uit.put("fout", fout);
        call.resolve(uit);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        handler.post(() -> {
            afronden(gestart, "gestopt", null);
            call.resolve();
        });
    }

    @PluginMethod
    public void focusAan(PluginCall call) {
        handler.post(() -> {
            JSObject uit = new JSObject();
            if (focusActief) {
                uit.put("gekregen", true);
                call.resolve(uit);
                return;
            }
            AudioManager am = audioManager();
            int r;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                focusVerzoek = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(
                        new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build()
                    )
                    .setOnAudioFocusChangeListener(focusLuisteraar, handler)
                    .build();
                r = am.requestAudioFocus(focusVerzoek);
            } else {
                r = am.requestAudioFocus(focusLuisteraar, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            }
            focusActief = r == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
            uit.put("gekregen", focusActief);
            call.resolve(uit);
        });
    }

    @PluginMethod
    public void focusUit(PluginCall call) {
        handler.post(() -> {
            geefFocusVrij();
            call.resolve();
        });
    }

    private void geefFocusVrij() {
        if (!focusActief) return;
        AudioManager am = audioManager();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && focusVerzoek != null) {
            am.abandonAudioFocusRequest(focusVerzoek);
        } else {
            am.abandonAudioFocus(focusLuisteraar);
        }
        focusVerzoek = null;
        focusActief = false;
    }

    @Override
    protected void handleOnDestroy() {
        afronden(false, null, "app gesloten");
        geefFocusVrij();
    }
}
