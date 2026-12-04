package nl.berkelblik.wikipoi;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Eigen geluid (0.30.7-beta, M9a/M4a): vóór super.onCreate registreren.
        registerPlugin(WikiPoiAudioPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
