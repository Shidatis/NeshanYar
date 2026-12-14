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
 * targetSdk 36 forces edge-to-edge; padding the WebView View breaks CSS {@code h-dvh}.
 * Capacitor SystemBars injects {@code --safe-area-inset-*}; we boot CSS that uses those
 * vars (including fixed sheets) and start a sticky FGS that polls when the UI is hidden.
 */
public class MainActivity extends BridgeActivity {
    private static final String SAFE_AREA_BOOT_JS =
        "(function(){"
            + "if(window.__tabloyarSafeAreaBoot)return;"
            + "window.__tabloyarSafeAreaBoot=1;"
            + "var css=["
            + "'html.tabloyar-cap-safe{',"
            + "'box-sizing:border-box!important;',"
            + "'height:100%!important;',"
            + "'max-height:100%!important;',"
            + "'padding-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;',"
            + "'padding-right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))!important;',"
            + "'padding-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'padding-left:var(--safe-area-inset-left,env(safe-area-inset-left,0px))!important;',"
            + "'background:#fff;',"
            + "'}',"
            + "'html.tabloyar-cap-safe,html.tabloyar-cap-safe body,html.tabloyar-cap-safe #__next{',"
            + "'height:100%!important;max-height:100%!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .h-dvh,html.tabloyar-cap-safe .min-h-dvh{',"
            + "'height:100%!important;max-height:100%!important;',"
            + "'}',"
            // Fixed sheets ignore html padding — pin them to the safe box.
            + "'html.tabloyar-cap-safe .sheet-left,html.tabloyar-cap-safe .sheet{',"
            + "'top:var(--safe-area-inset-top,env(safe-area-inset-top,0px))!important;',"
            + "'bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'height:auto!important;',"
            + "'max-height:none!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .sheet-left{',"
            + "'left:var(--safe-area-inset-left,env(safe-area-inset-left,0px))!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .sheet{',"
            + "'right:var(--safe-area-inset-right,env(safe-area-inset-right,0px))!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .sheet-down{',"
            + "'bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))!important;',"
            + "'left:calc(16px + var(--safe-area-inset-left,env(safe-area-inset-left,0px)))!important;',"
            + "'right:calc(16px + var(--safe-area-inset-right,env(safe-area-inset-right,0px)))!important;',"
            + "'max-height:calc(95% - var(--safe-area-inset-top,env(safe-area-inset-top,0px)) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)))!important;',"
            + "'}',"
            + "'html.tabloyar-cap-safe .modal-overlay .modal{',"
            + "'margin-top:var(--safe-area-inset-top,env(safe-area-inset-top,0px));',"
            + "'margin-bottom:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));',"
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

    /**
     * Keep JS timers alive while backgrounded so the in-page poll can continue
     * until the process is killed; the FGS covers the killed / home-screen case.
     */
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
