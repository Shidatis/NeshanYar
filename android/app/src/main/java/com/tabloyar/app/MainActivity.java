package com.tabloyar.app;

import android.graphics.Color;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import java.util.Collections;

/**
 * targetSdk 36 is edge-to-edge. Global safe-area CSS lives in
 * {@code app/capacitor-native.css}; this injects the same rules at document-start
 * so production works before a frontend deploy. No body transform (breaks Popovers).
 */
public class MainActivity extends BridgeActivity {
    /** Keep in sync with {@code app/capacitor-native.css}. */
    private static final String SAFE_AREA_BOOT_JS =
        "(function(){"
            + "if(window.__tabloyarSafeAreaBoot)return;"
            + "window.__tabloyarSafeAreaBoot=1;"
            + "var css=["
            + "'html.tabloyar-cap-safe{height:100%;overflow:hidden;background:#fff;}',"
            + "'html.tabloyar-cap-safe body{',"
            + "'box-sizing:border-box!important;height:100%!important;min-height:0!important;',"
            + "'max-width:none!important;margin:0!important;overflow:hidden!important;',"
            + "'padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;',"
            + "'padding-right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))!important;',"
            + "'padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'padding-left:var(--safe-area-inset-left,env(safe-area-inset-left,0px))!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe #__next{height:100%!important;max-height:100%!important;min-height:0!important;}',"
            + "'html.tabloyar-cap-safe .h-dvh,html.tabloyar-cap-safe .h-screen{height:100%!important;max-height:100%!important;}',"
            + "'html.tabloyar-cap-safe .min-h-dvh,html.tabloyar-cap-safe .min-h-screen{min-height:100%!important;}',"
            + "'html.tabloyar-cap-safe .sheet-overlay,html.tabloyar-cap-safe .sheet-overlay-down,',"
            + "'html.tabloyar-cap-safe .sheet-overlay-left,html.tabloyar-cap-safe .modal-overlay{',"
            + "'inset:unset!important;',"
            + "'top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;',"
            + "'right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))!important;',"
            + "'bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'left:var(--safe-area-inset-left,env(safe-area-inset-left,0px))!important;',"
            + "'width:auto!important;height:auto!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .sheet-left,html.tabloyar-cap-safe .sheet{',"
            + "'top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;',"
            + "'bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'height:auto!important;max-height:none!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .sheet-left{left:var(--safe-area-inset-left,env(safe-area-inset-left,0px))!important;}',"
            + "'html.tabloyar-cap-safe .sheet{right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))!important;}',"
            + "'html.tabloyar-cap-safe .sheet-down{',"
            + "'bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'left:calc(16px + var(--safe-area-inset-left,env(safe-area-inset-left,0px)))!important;',"
            + "'right:calc(16px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)))!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .toast-region,html.tabloyar-cap-safe .fixed.top-4.z-200{',"
            + "'top:calc(1rem + var(--safe-area-inset-top,env(safe-area-inset-top,0px)))!important;',"
            + "'}'"
            + "].join('');"
            + "var s=document.createElement('style');"
            + "s.id='tabloyar-cap-safe';"
            + "s.textContent=css;"
            + "(document.head||document.documentElement).appendChild(s);"
            + "document.documentElement.classList.add('tabloyar-cap-safe');"
            + "})();";

    private static final String READ_SEEN_JS =
        "(function(){try{return localStorage.getItem('neshanyar:native-notif-seen-ids');}catch(e){return null;}})()";

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);

        EdgeToEdge.enable(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);

        Bridge bridge = getBridge();
        WebView webView = bridge != null ? bridge.getWebView() : null;
        if (webView != null) {
            WebView.setWebContentsDebuggingEnabled(true);
            webView.setBackgroundColor(Color.WHITE);
            installSafeAreaBoot(webView);
        }

        NotificationKeepAliveService.start(this);

        getOnBackPressedDispatcher()
            .addCallback(
                this,
                new OnBackPressedCallback(true) {
                    @Override
                    public void handleOnBackPressed() {
                        WebView wv = getBridge() != null ? getBridge().getWebView() : null;
                        if (wv != null && wv.canGoBack()) {
                            wv.goBack();
                            return;
                        }
                        setEnabled(false);
                        getOnBackPressedDispatcher().onBackPressed();
                    }
                }
            );
    }

    private void installSafeAreaBoot(WebView webView) {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(
                webView,
                SAFE_AREA_BOOT_JS,
                Collections.singleton("*")
            );
            return;
        }
        webView.post(() -> webView.evaluateJavascript(SAFE_AREA_BOOT_JS, null));
    }

    @Override
    public void onResume() {
        super.onResume();
        AppPresence.setVisible(true);
    }

    @Override
    public void onStop() {
        syncSeenIdsFromWebView();
        AppPresence.setVisible(false);
        super.onStop();
    }

    private void syncSeenIdsFromWebView() {
        Bridge bridge = getBridge();
        WebView webView = bridge != null ? bridge.getWebView() : null;
        if (webView == null) return;
        webView.evaluateJavascript(
            READ_SEEN_JS,
            value -> {
                if (value == null || "null".equals(value)) return;
                NotificationKeepAliveService.syncSeenIds(getApplicationContext(), value);
            }
        );
    }

    @Override
    public void onPause() {
        super.onPause();
        Bridge bridge = getBridge();
        WebView webView = bridge != null ? bridge.getWebView() : null;
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
        }
    }
}
