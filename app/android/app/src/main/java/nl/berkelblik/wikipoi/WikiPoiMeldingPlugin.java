package nl.berkelblik.wikipoi;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * WikiPoiMelding (0.32.0-beta, N2d-b: F1a–F5a).
 *
 * Melding per POI mét foto. De plugin @capacitor/local-notifications kan alleen
 * plaatjes uit de app zelf tonen (geen foto van internet); daarom zet dit eigen
 * onderdeel de melding zelf neer. Kanaal (wikipoi-poi-2, met de fietsbel) en
 * meldingsnummers blijven die van meldingen.js; weghalen gaat nog steeds via
 * de plugin (removeDeliveredNotificationsById = cancel(id), werkt ook hiervoor).
 *
 * 1. fotosVooraf({ fotos: [{ id, url }], wissen, userAgent }): met wissen (begin van
 *    de rit) wist F4a eerst de map met foto's van de vorige rit; F3a haalt daarna in
 *    de achtergrond alle foto's op (verkleind bewaard; wat er al staat, wordt
 *    overgeslagen). Zonder wissen: aanvullen (0.32.1-beta, samenvattingen die net
 *    vóór de start binnenkwamen). Klaar → gebeurtenis "fotos" { ronde, totaal, bewaard, mislukt }.
 * 2. toon({ id, kanaal, titel, tekst, lang, poiId, fotoUrl, icoon, userAgent }):
 *    foto uit de map; ontbreekt die, dan hoogstens ± 2 s ophalen (F3a-terugval).
 *    F2a: dichtgeklapt klein fotootje (largeIcon), uitgeklapt grote foto
 *    (BigPictureStyle, tekst = klok en afstand). Zonder foto: lange tekst, zoals
 *    vroeger. Antwoord { foto: true/false, reden }.
 * 1b. (0.32.2-beta, F7a) fotosWissen() en fotoBewaar({ id, data }): het browsergedeelte van de app
 *    haalt de foto's zelf op (proefrit 8 dec: hier lukte "thumb.wikimedia.org" niet, ook met het scherm
 *    aan, in het eco-scherm wel) en geeft ze als JPEG (base64) door; fotosVooraf vult daarna alleen aan
 *    wat nog ontbreekt.
 * 3. Tik op de melding: WikiPoi komt naar voren, gebeurtenis "tik" { poiId }
 *    (bewaard tot er een luisteraar is).
 *
 * Alleen gewone Android-onderdelen (geen androidx), zodat de code in de cloud
 * met javac te controleren is.
 */
@CapacitorPlugin(name = "WikiPoiMelding")
public class WikiPoiMeldingPlugin extends Plugin {

    static final String ACTIE_TIK = "nl.berkelblik.wikipoi.MELDING_TIK";
    static final String EXTRA_POI = "wikipoiPoiId";
    static final String EXTRA_AFGELEVERD = "wikipoiAfgeleverd";

    private static final String MAP = "meldingfotos";
    private static final int MAX_ZIJDE = 640;
    private static final int MAX_BYTES = 3 * 1024 * 1024;
    // F3a-terugval bij de melding: hoogstens ± 2 s wachten (verbinden + lezen).
    private static final int SNEL_VERBINDEN_MS = 1000;
    private static final int SNEL_LEZEN_MS = 1000;
    // Vooraf (scherm aan, geen haast).
    private static final int VOORAF_VERBINDEN_MS = 8000;
    private static final int VOORAF_LEZEN_MS = 10000;

    private final ExecutorService vooraf = Executors.newSingleThreadExecutor();
    private final ExecutorService melding = Executors.newSingleThreadExecutor();
    private volatile int ronde = 0;

    @Override
    public void load() {
        // Koude start via een tik (WikiPoi was afgesloten).
        if (getActivity() != null) bekijkIntent(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        bekijkIntent(intent);
    }

    private void bekijkIntent(Intent intent) {
        if (intent == null || !ACTIE_TIK.equals(intent.getAction())) return;
        String poiId = intent.getStringExtra(EXTRA_POI);
        // Niet nog eens afleveren bij een herstart van de activity (de actie zelf blijft staan, zodat
        // de plugin local-notifications deze intent niet als de zijne ziet).
        if (poiId == null || intent.getBooleanExtra(EXTRA_AFGELEVERD, false)) return;
        intent.putExtra(EXTRA_AFGELEVERD, true);
        JSObject data = new JSObject();
        data.put("poiId", poiId);
        notifyListeners("tik", data, true);
    }

    // ---- Foto's in de map ----

    private File map() {
        File m = new File(getContext().getCacheDir(), MAP);
        if (!m.isDirectory()) m.mkdirs();
        return m;
    }

    private static String bestandsnaam(String poiId) {
        String schoon = poiId.replaceAll("[^A-Za-z0-9_-]", "_");
        if (schoon.length() > 40) schoon = schoon.substring(0, 40);
        return schoon + "_" + Integer.toHexString(poiId.hashCode()) + ".img";
    }

    private File fotoBestand(String poiId) {
        return new File(map(), bestandsnaam(poiId));
    }

    private static void wisMap(File m) {
        File[] lijst = m.listFiles();
        if (lijst == null) return;
        for (File f : lijst) {
            // Niet erg als het mislukt: hooguit een oude foto die blijft staan.
            //noinspection ResultOfMethodCallIgnored
            f.delete();
        }
    }

    /** Foto ophalen en verkleind bewaren; geeft de bitmap terug of gooit een fout. */
    private Bitmap haalOp(String url, File doel, String userAgent, int verbindenMs, int lezenMs) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(verbindenMs);
        c.setReadTimeout(lezenMs);
        c.setInstanceFollowRedirects(true);
        if (userAgent != null && !userAgent.isEmpty()) c.setRequestProperty("User-Agent", userAgent);
        try {
            int code = c.getResponseCode();
            if (code != 200) throw new Exception("http " + code);
            byte[] data;
            try (InputStream in = c.getInputStream()) {
                java.io.ByteArrayOutputStream buf = new java.io.ByteArrayOutputStream();
                byte[] stuk = new byte[16384];
                int n;
                while ((n = in.read(stuk)) > 0) {
                    buf.write(stuk, 0, n);
                    if (buf.size() > MAX_BYTES) throw new Exception("te groot");
                }
                data = buf.toByteArray();
            }
            Bitmap bmp = verklein(data);
            if (bmp == null) throw new Exception("geen plaatje");
            File tijdelijk = new File(doel.getPath() + ".tmp");
            try (OutputStream uit = new FileOutputStream(tijdelijk)) {
                bmp.compress(Bitmap.CompressFormat.JPEG, 85, uit);
            }
            if (!tijdelijk.renameTo(doel)) {
                //noinspection ResultOfMethodCallIgnored
                tijdelijk.delete();
            }
            return bmp;
        } finally {
            c.disconnect();
        }
    }

    private static Bitmap verklein(byte[] data) {
        BitmapFactory.Options maat = new BitmapFactory.Options();
        maat.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(data, 0, data.length, maat);
        if (maat.outWidth <= 0 || maat.outHeight <= 0) return null;
        int stap = 1;
        while (Math.max(maat.outWidth, maat.outHeight) / (stap * 2) >= MAX_ZIJDE) stap *= 2;
        BitmapFactory.Options opties = new BitmapFactory.Options();
        opties.inSampleSize = stap;
        return BitmapFactory.decodeByteArray(data, 0, data.length, opties);
    }

    // ---- 1b. Foto's uit het browsergedeelte (0.32.2-beta, F7a) ----

    @PluginMethod
    public void fotosWissen(PluginCall call) {
        ronde++; // een lopende ronde van een vorige rit stopt
        wisMap(map());
        call.resolve();
    }

    @PluginMethod
    public void fotoBewaar(PluginCall call) {
        String id = call.getString("id", "");
        String data = call.getString("data", "");
        if (id == null || id.isEmpty() || data == null || data.isEmpty()) {
            call.reject("id of data ontbreekt");
            return;
        }
        try {
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            if (bytes.length > MAX_BYTES) throw new Exception("te groot");
            Bitmap bmp = verklein(bytes);
            if (bmp == null) throw new Exception("geen plaatje");
            File doel = fotoBestand(id);
            File tijdelijk = new File(doel.getPath() + ".tmp");
            try (OutputStream uit = new FileOutputStream(tijdelijk)) {
                bmp.compress(Bitmap.CompressFormat.JPEG, 85, uit);
            }
            if (!tijdelijk.renameTo(doel)) {
                //noinspection ResultOfMethodCallIgnored
                tijdelijk.delete();
                throw new Exception("bewaren mislukt");
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("foto bewaren: " + e.getMessage());
        }
    }

    // ---- 1. Foto's vooraf ----

    @PluginMethod
    public void fotosVooraf(PluginCall call) {
        final JSArray fotos = call.getArray("fotos", new JSArray());
        final String userAgent = call.getString("userAgent", "");
        final boolean wissen = Boolean.TRUE.equals(call.getBoolean("wissen", true));
        final int mijnRonde = ++ronde;
        final int totaal = fotos.length();
        vooraf.execute(() -> {
            File m = map();
            if (wissen) wisMap(m);
            int bewaard = 0;
            int mislukt = 0;
            String eersteFout = null;
            for (int i = 0; i < totaal; i++) {
                if (mijnRonde != ronde) return; // nieuwe rit gestart
                try {
                    JSONObject f = fotos.getJSONObject(i);
                    String id = f.optString("id", "");
                    String url = f.optString("url", "");
                    if (id.isEmpty() || url.isEmpty()) continue;
                    File doel = new File(m, bestandsnaam(id));
                    if (doel.exists()) {
                        bewaard++;
                        continue;
                    }
                    haalOp(url, doel, userAgent, VOORAF_VERBINDEN_MS, VOORAF_LEZEN_MS);
                    bewaard++;
                } catch (Exception e) {
                    mislukt++;
                    if (eersteFout == null) eersteFout = "Android: " + e.getMessage();
                }
            }
            if (mijnRonde != ronde) return;
            JSObject data = new JSObject();
            data.put("ronde", mijnRonde);
            data.put("totaal", totaal);
            data.put("bewaard", bewaard);
            data.put("mislukt", mislukt);
            if (eersteFout != null) data.put("fout", eersteFout);
            notifyListeners("fotos", data);
        });
        JSObject antwoord = new JSObject();
        antwoord.put("ronde", mijnRonde);
        call.resolve(antwoord);
    }

    // ---- 2. Melding tonen ----

    @PluginMethod
    public void toon(PluginCall call) {
        Integer id = call.getInt("id");
        String kanaal = call.getString("kanaal", "");
        if (id == null || kanaal == null || kanaal.isEmpty()) {
            call.reject("id of kanaal ontbreekt");
            return;
        }
        Context context = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            && context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            call.reject("geen toestemming voor meldingen");
            return;
        }
        melding.execute(() -> {
            try {
                call.resolve(bouwEnToon(call, id, kanaal));
            } catch (Exception e) {
                call.reject("melding mislukt: " + e.getMessage());
            }
        });
    }

    private JSObject bouwEnToon(PluginCall call, int id, String kanaal) {
        Context context = getContext();
        String titel = call.getString("titel", "");
        String tekst = call.getString("tekst", "");
        String lang = call.getString("lang", "");
        String poiId = call.getString("poiId", "");
        String fotoUrl = call.getString("fotoUrl", "");
        String icoon = call.getString("icoon", "ic_melding_route");
        String userAgent = call.getString("userAgent", "");

        Bitmap foto = null;
        String reden = null;
        File bestand = poiId.isEmpty() ? null : fotoBestand(poiId);
        if (bestand != null && bestand.exists()) {
            foto = BitmapFactory.decodeFile(bestand.getPath());
            if (foto == null) reden = "bewaarde foto onleesbaar";
        }
        if (foto == null && bestand != null && fotoUrl != null && !fotoUrl.isEmpty()) {
            try {
                foto = haalOp(fotoUrl, bestand, userAgent, SNEL_VERBINDEN_MS, SNEL_LEZEN_MS);
                reden = null;
            } catch (Exception e) {
                reden = "ophalen mislukt (" + e.getMessage() + ")";
            }
        }
        if (foto == null && reden == null) reden = "geen foto bij deze POI";

        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            b = new Notification.Builder(context, kanaal);
        } else {
            b = new Notification.Builder(context);
        }
        int klein = context.getResources().getIdentifier(icoon, "drawable", context.getPackageName());
        if (klein == 0) klein = context.getApplicationInfo().icon;
        b.setSmallIcon(klein)
            .setContentTitle(titel)
            .setContentText(tekst.isEmpty() ? lang : tekst)
            .setAutoCancel(true)
            .setContentIntent(tikIntent(context, id, poiId));
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            // Android 7: geen kanaal; geluid en "geen pop-up" (M5a) hier zetten.
            b.setPriority(Notification.PRIORITY_DEFAULT);
            b.setSound(Uri.parse("android.resource://" + context.getPackageName() + "/raw/fietsbel"));
            b.setDefaults(Notification.DEFAULT_VIBRATE);
        }
        if (foto != null) {
            // F2a: dichtgeklapt klein fotootje, uitgeklapt grote foto.
            b.setLargeIcon(foto);
            Notification.BigPictureStyle stijl = new Notification.BigPictureStyle()
                .bigPicture(foto)
                .bigLargeIcon((Bitmap) null);
            if (!tekst.isEmpty()) stijl.setSummaryText(tekst);
            b.setStyle(stijl);
        } else if (!lang.isEmpty()) {
            b.setStyle(new Notification.BigTextStyle().bigText(tekst.isEmpty() ? lang : tekst + "\n" + lang));
        }
        NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) throw new IllegalStateException("geen NotificationManager");
        nm.notify(id, b.build());

        JSObject antwoord = new JSObject();
        antwoord.put("foto", foto != null);
        if (reden != null) antwoord.put("reden", reden);
        return antwoord;
    }

    private PendingIntent tikIntent(Context context, int id, String poiId) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(ACTIE_TIK);
        intent.putExtra(EXTRA_POI, poiId);
        intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int vlaggen = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(context, id, intent, vlaggen);
    }

    @Override
    protected void handleOnDestroy() {
        ronde++;
        vooraf.shutdownNow();
        melding.shutdownNow();
    }
}
