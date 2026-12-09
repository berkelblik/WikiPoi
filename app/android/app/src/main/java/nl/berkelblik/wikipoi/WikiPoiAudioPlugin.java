package nl.berkelblik.wikipoi;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;

import java.io.File;
import java.io.FileInputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * WikiPoiAudio (0.30.7-beta, M9a + M4a).
 *
 * Eigen klein Android-onderdeel voor twee dingen die de WebView niet kan als
 * WikiPoi niet zichtbaar is (scherm uit of een andere app vooraan):
 *
 * 1. speel/stop: een mp3 van een eigen POI afspelen met Android MediaPlayer
 *    (HTML-audio begint dan niet). Bron: een internetlink (http/https) of een
 *    bewaard bestand in de app (http(s)://localhost/_capacitor_file_/… van
 *    Capacitor.convertFileSrc). Sinds 0.33.3-beta (A2a) geeft de JavaScript-kant
 *    bij een bewaard bestand ook "pad" mee (het pad op de telefoon); zonder pad
 *    wordt het adres hier terugvertaald, met http én https (A1a: Capacitor 8
 *    geeft standaard https://localhost; proefrit 9 dec "begon niet binnen 7 s").
 *    Een ander localhost-adres of een ontbrekend bestand wordt meteen geweigerd,
 *    zodat de JavaScript-kant direct terugvalt op voorlezen (A3a).
 *    Gebeurtenis "audio" met { nr, soort: 'gestart' | 'einde' | 'fout', duurMs, code }.
 *    nr hoort bij één aanroep van speel(), zodat een late gebeurtenis van een
 *    vorige mp3 genegeerd kan worden.
 *
 * 2. focusAan/focusUit: andere apps (bijv. Spotify) tijdelijk zachter zetten
 *    (audio focus AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK), zolang WikiPoi een POI
 *    voorleest of afspeelt. focusUit geeft de focus terug: de muziek gaat weer
 *    op het oude volume.
 *
 * Wanneer dit gebruikt wordt, beslist de JavaScript-kant (spreek.js): alleen met
 * de achtergrond-GPS en WikiPoi niet zichtbaar.
 */
@CapacitorPlugin(name = "WikiPoiAudio")
public class WikiPoiAudioPlugin extends Plugin {

    // A1a: http én https, met of zonder poort.
    private static final Pattern BESTAND = Pattern.compile(
        "^https?://localhost(:\\d+)?/_capacitor_file_(/[^?#]*).*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern LOCALHOST = Pattern.compile(
        "^https?://localhost([:/?#].*)?$", Pattern.CASE_INSENSITIVE);

    private MediaPlayer speler = null;
    private int spelerNr = 0;
    private AudioFocusRequest focusVerzoek = null;
    private boolean focusActief = false;

    // Nodig voor de oude manier (Android 7) en als luisteraar; WikiPoi reageert
    // niet op focusverlies (voorlezen gaat door, zoals nu).
    private final AudioManager.OnAudioFocusChangeListener focusLuisteraar = (verandering) -> {};

    private AudioAttributes attributen() {
        return new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build();
    }

    private void meld(int nr, String soort, int duurMs, int code) {
        JSObject data = new JSObject();
        data.put("nr", nr);
        data.put("soort", soort);
        data.put("duurMs", duurMs);
        data.put("code", code);
        notifyListeners("audio", data);
    }

    private void ruimSpelerOp() {
        if (speler != null) {
            try {
                speler.stop();
            } catch (Exception e) {
                // Niets aan de hand: speelde nog niet.
            }
            speler.release();
            speler = null;
        }
    }

    @PluginMethod
    public void speel(PluginCall call) {
        String src = call.getString("src", "");
        if (src == null || src.isEmpty()) {
            call.reject("geen bron");
            return;
        }
        // Eerst bepalen wat er gespeeld wordt; kan dat niet, dan meteen weigeren (A3a).
        String pad = call.getString("pad", null);
        if (pad == null || pad.isEmpty()) {
            Matcher m = BESTAND.matcher(src);
            if (m.matches()) pad = Uri.decode(m.group(2));
        }
        if (pad == null && LOCALHOST.matcher(src).matches()) {
            call.reject("adres in de app, geen bestand: " + src.substring(0, Math.min(src.length(), 60)));
            return;
        }
        if (pad != null && !new File(pad).isFile()) {
            call.reject("bestand niet gevonden: " + pad.substring(pad.lastIndexOf('/') + 1));
            return;
        }
        ruimSpelerOp();
        final int nr = ++spelerNr;
        Context context = getContext();
        try {
            MediaPlayer mp = new MediaPlayer();
            speler = mp;
            mp.setAudioAttributes(attributen());
            // CPU wakker houden zolang de mp3 speelt (scherm uit).
            mp.setWakeMode(context, PowerManager.PARTIAL_WAKE_LOCK);
            if (pad != null) {
                // Zelf openen: het bestand staat in de eigen map van WikiPoi.
                try (FileInputStream in = new FileInputStream(pad)) {
                    mp.setDataSource(in.getFD());
                }
            } else {
                mp.setDataSource(context, Uri.parse(src));
            }
            mp.setOnPreparedListener((p) -> {
                if (nr != spelerNr) return;
                p.start();
                meld(nr, "gestart", Math.max(0, p.getDuration()), 0);
            });
            mp.setOnCompletionListener((p) -> {
                if (nr != spelerNr) return;
                meld(nr, "einde", 0, 0);
                ruimSpelerOp();
            });
            mp.setOnErrorListener((p, wat, extra) -> {
                if (nr != spelerNr) return true;
                meld(nr, "fout", 0, extra != 0 ? extra : wat);
                ruimSpelerOp();
                return true;
            });
            mp.prepareAsync();
            JSObject antwoord = new JSObject();
            antwoord.put("nr", nr);
            call.resolve(antwoord);
        } catch (Exception e) {
            ruimSpelerOp();
            call.reject("afspelen mislukt: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        spelerNr++;
        ruimSpelerOp();
        call.resolve();
    }

    @PluginMethod
    public void focusAan(PluginCall call) {
        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        JSObject antwoord = new JSObject();
        if (am == null) {
            antwoord.put("gekregen", false);
            call.resolve(antwoord);
            return;
        }
        int uitslag;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (focusVerzoek == null) {
                focusVerzoek = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(attributen())
                    .setOnAudioFocusChangeListener(focusLuisteraar)
                    .build();
            }
            uitslag = am.requestAudioFocus(focusVerzoek);
        } else {
            uitslag = am.requestAudioFocus(
                focusLuisteraar, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
        }
        focusActief = uitslag == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        antwoord.put("gekregen", focusActief);
        call.resolve(antwoord);
    }

    @PluginMethod
    public void focusUit(PluginCall call) {
        geefFocusTerug();
        call.resolve();
    }

    private void geefFocusTerug() {
        AudioManager am = (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (focusVerzoek != null) am.abandonAudioFocusRequest(focusVerzoek);
            } else {
                am.abandonAudioFocus(focusLuisteraar);
            }
        }
        focusActief = false;
    }

    @Override
    protected void handleOnDestroy() {
        spelerNr++;
        ruimSpelerOp();
        if (focusActief) geefFocusTerug();
    }
}
