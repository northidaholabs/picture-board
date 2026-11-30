package com.northidaholabs.board;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PaperPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
