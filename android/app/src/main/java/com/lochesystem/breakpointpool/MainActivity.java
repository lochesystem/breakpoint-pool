package com.lochesystem.breakpointpool;

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import com.getcapacitor.WebViewListener;
import android.view.View;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle state) {
        SplashScreen.installSplashScreen(this);
        registerPlugin(MenuTilt.class);
        registerPlugin(PoolFiles.class);
        super.onCreate(state);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(params);
        }
        immersive();

        // Draw the scene edge to edge. Only interactive elements need cutout clearance.
        if (getBridge() == null) return;
        // The local Twin Tails ident plays before the first tap.
        getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        View content = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(content, (view, insets) -> {
            updateCutout(getBridge().getWebView(), insets);
            return insets;
        });
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                updateCutout(webView, ViewCompat.getRootWindowInsets(content));
            }
        });
        ViewCompat.requestApplyInsets(content);
    }

    private void updateCutout(WebView web, WindowInsetsCompat insets) {
        if (web == null || insets == null) return;
        Insets cutout = insets.getInsets(WindowInsetsCompat.Type.displayCutout());
        float density = getResources().getDisplayMetrics().density;
        web.evaluateJavascript("(() => {const s=document.documentElement.style;"
            + "s.setProperty('--cut-top','" + Math.round(cutout.top / density) + "px');"
            + "s.setProperty('--cut-bottom','" + Math.round(cutout.bottom / density) + "px');"
            + "s.setProperty('--cut-left','" + Math.round(cutout.left / density) + "px');"
            + "s.setProperty('--cut-right','" + Math.round(cutout.right / density) + "px');"
            + "window.dispatchEvent(new Event('bp-insets'));})();", null);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    private void immersive() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }
}
