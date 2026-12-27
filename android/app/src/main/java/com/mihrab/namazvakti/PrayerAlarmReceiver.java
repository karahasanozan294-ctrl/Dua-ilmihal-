package com.mihrab.namazvakti;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class PrayerAlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        PrayerBarHelper.applyFromStorage(context);

        if (intent != null) {
            String actionType = intent.getStringExtra("actionType");
            String title = intent.getStringExtra("title");
            String body = intent.getStringExtra("body");
            if ("alert".equals(actionType) && title != null && body != null) {
                PrayerBarHelper.postAlertNotification(context, title, body);
            } else if ("watch".equals(actionType) && title != null && body != null) {
                PrayerBarHelper.postWatchSummaryNotification(context, title, body);
            }
        }
    }
}
