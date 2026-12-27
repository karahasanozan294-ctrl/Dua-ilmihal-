package com.mihrab.namazvakti;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;

public class LaunchRouterActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        boolean hasWatchFeature = getPackageManager().hasSystemFeature(PackageManager.FEATURE_WATCH);
        int uiModeType = getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK;
        boolean isWatchUi = (uiModeType == Configuration.UI_MODE_TYPE_WATCH);

        boolean hasWebView = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                PackageInfo pkg = WebView.getCurrentWebViewPackage();
                hasWebView = (pkg != null);
            } catch (Throwable t) {
                hasWebView = false;
            }
        }

        Class<?> target = (hasWatchFeature || isWatchUi || !hasWebView)
            ? WearWatchActivity.class
            : MainActivity.class;

        Intent next = new Intent(this, target);
        next.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
        startActivity(next);
        finish();
    }
}
