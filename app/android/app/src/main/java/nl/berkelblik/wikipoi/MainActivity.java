package nl.berkelblik.wikipoi;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Eigen Android-onderdeel (0.30.7-beta, M9a + M4a): mp3 en muziek zachter op de achtergrond.
        registerPlugin(WikiPoiAudioPlugin.class);
        // Eigen Android-onderdeel (0.32.0-beta, N2d-b): melding per POI met foto.
        registerPlugin(WikiPoiMeldingPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
