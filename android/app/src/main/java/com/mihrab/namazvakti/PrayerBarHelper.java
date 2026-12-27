package com.mihrab.namazvakti;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

public class PrayerBarHelper {
    public static final String PREFS_NAME = "mihrab_prefs";
    public static final String KEY_SCHEDULE_JSON = "schedule_json";
    public static final String CHANNEL_BAR_ID = "mihrab_prayer_bar";
    public static final String CHANNEL_ALERT_ID = "mihrab_prayer_alerts";
    public static final String CHANNEL_WATCH_ID = "mihrab_watch_mirror";
    public static final int BAR_NOTIFICATION_ID = 1001;
    public static final int WATCH_NOTIFICATION_ID = 1002;
    public static final int ALARM_REFRESH_REQUEST_BASE = 2000;
    public static final int ALARM_ALERT_REQUEST_BASE = 3000;
    public static final int ALARM_WATCH_REQUEST_BASE = 5000;

    public static void ensureChannels(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = context.getSystemService(NotificationManager.class);
            if (nm == null) return;

            NotificationChannel barChannel = new NotificationChannel(
                CHANNEL_BAR_ID,
                "Sabit Namaz Vakitleri Çubuğu",
                NotificationManager.IMPORTANCE_LOW
            );
            barChannel.setDescription("Bildirim çubuğunda günlük namaz vakitlerini ve geri sayımı gösterir.");
            barChannel.setShowBadge(false);
            barChannel.setSound(null, null);
            barChannel.enableVibration(false);
            barChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(barChannel);

            NotificationChannel alertChannel = new NotificationChannel(
                CHANNEL_ALERT_ID,
                "Namaz Vakti Uyarıları",
                NotificationManager.IMPORTANCE_HIGH
            );
            alertChannel.setDescription("Ezan vakti girdiğinde veya öncesinde sesli/titreşimli bildirim gönderir.");
            alertChannel.enableVibration(true);
            alertChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(alertChannel);

            NotificationChannel watchChannel = new NotificationChannel(
                CHANNEL_WATCH_ID,
                "Akıllı Saat Vakit Özeti",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            watchChannel.setDescription("Akıllı saat ve bilekliklere vakit geçişlerini yansıtır.");
            watchChannel.setSound(null, null);
            watchChannel.enableVibration(true);
            watchChannel.setShowBadge(false);
            watchChannel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(watchChannel);
        }
    }

    public static boolean hasNotificationPermission(Context context) {
        if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) {
            return false;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return ContextCompat.checkSelfPermission(
                context,
                android.Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED;
        }
        return true;
    }

    public static void saveAndApplySchedule(Context context, JSONObject payload) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_SCHEDULE_JSON, payload.toString()).apply();
        applyFromStorage(context);
    }

    public static void applyFromStorage(Context context) {
        ensureChannels(context);
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_SCHEDULE_JSON, null);
        if (raw == null || raw.isEmpty()) {
            return;
        }

        try {
            JSONObject data = new JSONObject(raw);
            boolean persistentEnabled = data.optBoolean("persistentEnabled", true);
            if (!persistentEnabled) {
                cancelPrayerBar(context);
            } else if (hasNotificationPermission(context)) {
                postPrayerBar(context, data);
            }
            updateAllWidgets(context, data);
            scheduleAlarms(context, data);
        } catch (Exception ignored) {
        }
    }

    public static boolean hasActiveWidgets(Context context) {
        AppWidgetManager awm = AppWidgetManager.getInstance(context);
        if (awm == null) return false;
        int[] wideIds = awm.getAppWidgetIds(new ComponentName(context, MihrabPrayerWidgetProvider.class));
        int[] compactIds = awm.getAppWidgetIds(new ComponentName(context, MihrabCompactWidgetProvider.class));
        return (wideIds != null && wideIds.length > 0) || (compactIds != null && compactIds.length > 0);
    }

    public static void updateAllWidgets(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_SCHEDULE_JSON, null);
        if (raw == null || raw.isEmpty()) return;
        try {
            updateAllWidgets(context, new JSONObject(raw));
        } catch (Exception ignored) {
        }
    }

    public static void updateAllWidgets(Context context, JSONObject data) {
        AppWidgetManager awm = AppWidgetManager.getInstance(context);
        if (awm == null) return;

        long now = System.currentTimeMillis();
        String locationName = data.optString("locationName", "İstanbul");
        String dateLabel = data.optString("dateLabel", "");
        String hijriLabel = data.optString("hijriLabel", "");

        JSONArray allPrayers = data.optJSONArray("prayers");
        if (allPrayers == null || allPrayers.length() < 6) return;

        JSONObject nextObj = null;
        int nextIndex = -1;
        for (int i = 0; i < allPrayers.length(); i++) {
            JSONObject p = allPrayers.optJSONObject(i);
            if (p != null && p.optLong("epochMs", 0L) > now) {
                nextObj = p;
                nextIndex = i;
                break;
            }
        }
        if (nextObj == null) {
            nextObj = allPrayers.optJSONObject(allPrayers.length() - 1);
            nextIndex = allPrayers.length() - 1;
        }

        int blockStart = (nextIndex >= 0 ? (nextIndex / 6) * 6 : 0);
        if (blockStart + 5 >= allPrayers.length()) {
            blockStart = Math.max(0, allPrayers.length() - 6);
        }

        JSONObject blockHead = allPrayers.optJSONObject(blockStart);
        String activeDateLabel = blockHead != null && !blockHead.optString("dateLabel", "").isEmpty()
            ? blockHead.optString("dateLabel", "")
            : dateLabel;
        String activeHijriLabel = blockHead != null && !blockHead.optString("hijriLabel", "").isEmpty()
            ? blockHead.optString("hijriLabel", "")
            : hijriLabel;

        String imsak = getTimeAt(allPrayers, blockStart);
        String gunes = getTimeAt(allPrayers, blockStart + 1);
        String ogle = getTimeAt(allPrayers, blockStart + 2);
        String ikindi = getTimeAt(allPrayers, blockStart + 3);
        String aksam = getTimeAt(allPrayers, blockStart + 4);
        String yatsi = getTimeAt(allPrayers, blockStart + 5);

        String nextKey = nextObj != null ? nextObj.optString("key", "") : "";
        String nextLabel = nextObj != null ? nextObj.optString("label", "") : "";
        String nextTime = nextObj != null ? nextObj.optString("time", "") : "";
        long nextEpochMs = nextObj != null ? nextObj.optLong("epochMs", now + 60000L) : (now + 60000L);
        long remainingMs = Math.max(0L, nextEpochMs - now);
        long chronoBase = SystemClock.elapsedRealtime() + remainingMs;

        Intent launchIntent = new Intent(context, LaunchRouterActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent launchPi = PendingIntent.getActivity(
            context,
            2,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String headerLocation = activeHijriLabel.isEmpty()
            ? locationName + (activeDateLabel.isEmpty() ? "" : " · " + activeDateLabel)
            : locationName + " · " + activeHijriLabel;

        int[] wideIds = awm.getAppWidgetIds(new ComponentName(context, MihrabPrayerWidgetProvider.class));
        if (wideIds != null && wideIds.length > 0) {
            String pkg = context.getPackageName();
            for (int widgetId : wideIds) {
                RemoteViews views = new RemoteViews(pkg, R.layout.widget_prayer_bar);
                views.setTextViewText(R.id.widget_location_date, headerLocation);
                views.setTextViewText(R.id.widget_next_label, "Sıradaki: " + nextLabel + " (" + nextTime + ")");
                views.setChronometer(R.id.widget_countdown, chronoBase, null, true);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    views.setChronometerCountDown(R.id.widget_countdown, true);
                }
                populateSixColumns(context, views, imsak, gunes, ogle, ikindi, aksam, yatsi, nextKey);
                views.setOnClickPendingIntent(R.id.widget_root, launchPi);
                awm.updateAppWidget(widgetId, views);
            }
        }

        int[] compactIds = awm.getAppWidgetIds(new ComponentName(context, MihrabCompactWidgetProvider.class));
        if (compactIds != null && compactIds.length > 0) {
            String pkg = context.getPackageName();
            JSONObject afterNext = nextIndex + 1 < allPrayers.length() ? allPrayers.optJSONObject(nextIndex + 1) : null;
            String afterText = afterNext != null
                ? "Sonrası: " + afterNext.optString("label", "") + " " + afterNext.optString("time", "")
                : "Öğle " + ogle + " · Akşam " + aksam;

            for (int widgetId : compactIds) {
                RemoteViews views = new RemoteViews(pkg, R.layout.widget_prayer_compact);
                views.setTextViewText(R.id.widget_compact_location, locationName + (activeHijriLabel.isEmpty() ? "" : " · " + activeHijriLabel));
                views.setTextViewText(R.id.widget_compact_next, nextLabel + " · " + nextTime);
                views.setTextViewText(R.id.widget_compact_sub, afterText);
                views.setChronometer(R.id.widget_compact_countdown, chronoBase, null, true);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    views.setChronometerCountDown(R.id.widget_compact_countdown, true);
                }
                views.setOnClickPendingIntent(R.id.widget_compact_root, launchPi);
                awm.updateAppWidget(widgetId, views);
            }
        }
    }

    public static void cancelPrayerBar(Context context) {
        NotificationManagerCompat.from(context).cancel(BAR_NOTIFICATION_ID);
    }

    private static void postPrayerBar(Context context, JSONObject data) {
        long now = System.currentTimeMillis();
        String locationName = data.optString("locationName", "İstanbul");
        String dateLabel = data.optString("dateLabel", "");
        String hijriLabel = data.optString("hijriLabel", "");

        JSONArray allPrayers = data.optJSONArray("prayers");
        if (allPrayers == null || allPrayers.length() < 6) return;

        // Tüm günler içinden sıradaki ilk vakti bul
        JSONObject nextObj = null;
        int nextIndex = -1;
        for (int i = 0; i < allPrayers.length(); i++) {
            JSONObject p = allPrayers.optJSONObject(i);
            if (p != null && p.optLong("epochMs", 0L) > now) {
                nextObj = p;
                nextIndex = i;
                break;
            }
        }
        if (nextObj == null) {
            nextObj = allPrayers.optJSONObject(allPrayers.length() - 1);
            nextIndex = allPrayers.length() - 1;
        }

        // Görüntülenecek 6 vakitlik günü belirle (7 günlük senkronize listeden sıradaki vakte ait günü seçer)
        int blockStart = (nextIndex >= 0 ? (nextIndex / 6) * 6 : 0);
        if (blockStart + 5 >= allPrayers.length()) {
            blockStart = Math.max(0, allPrayers.length() - 6);
        }

        JSONObject blockHead = allPrayers.optJSONObject(blockStart);
        String activeDateLabel = blockHead != null && !blockHead.optString("dateLabel", "").isEmpty()
            ? blockHead.optString("dateLabel", "")
            : dateLabel;
        String activeHijriLabel = blockHead != null && !blockHead.optString("hijriLabel", "").isEmpty()
            ? blockHead.optString("hijriLabel", "")
            : hijriLabel;

        String imsak = getTimeAt(allPrayers, blockStart);
        String gunes = getTimeAt(allPrayers, blockStart + 1);
        String ogle = getTimeAt(allPrayers, blockStart + 2);
        String ikindi = getTimeAt(allPrayers, blockStart + 3);
        String aksam = getTimeAt(allPrayers, blockStart + 4);
        String yatsi = getTimeAt(allPrayers, blockStart + 5);

        String nextKey = nextObj != null ? nextObj.optString("key", "") : "";
        String nextLabel = nextObj != null ? nextObj.optString("label", "") : "";
        String nextTime = nextObj != null ? nextObj.optString("time", "") : "";
        long nextEpochMs = nextObj != null ? nextObj.optLong("epochMs", now + 60000L) : (now + 60000L);

        String pkg = context.getPackageName();
        RemoteViews compactView = new RemoteViews(pkg, R.layout.notification_prayer_bar);
        RemoteViews expandedView = new RemoteViews(pkg, R.layout.notification_prayer_bar_big);

        String headerLocation = activeHijriLabel.isEmpty()
            ? locationName + (activeDateLabel.isEmpty() ? "" : " · " + activeDateLabel)
            : locationName + " · " + activeHijriLabel;
        expandedView.setTextViewText(R.id.notif_location_date, headerLocation);
        expandedView.setTextViewText(R.id.notif_next_label, "Sıradaki: " + nextLabel + " (" + nextTime + ")");

        populateSixColumns(context, compactView, imsak, gunes, ogle, ikindi, aksam, yatsi, nextKey);
        populateSixColumns(context, expandedView, imsak, gunes, ogle, ikindi, aksam, yatsi, nextKey);

        Intent launchIntent = new Intent(context, LaunchRouterActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_BAR_ID)
            .setSmallIcon(R.drawable.ic_stat_mihrab)
            .setColor(0xFF0F6E56)
            .setContentTitle(locationName + " · " + nextLabel + " (" + nextTime + ")")
            .setContentText("İmsak " + imsak + " · Öğle " + ogle + " · İkindi " + ikindi + " · Akşam " + aksam + " · Yatsı " + yatsi)
            .setCustomContentView(compactView)
            .setCustomBigContentView(expandedView)
            .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
            .setContentIntent(contentIntent)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setSilent(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setWhen(nextEpochMs)
            .setShowWhen(true)
            .setUsesChronometer(true);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            builder.setChronometerCountDown(true);
        }

        try {
            NotificationManagerCompat.from(context).notify(BAR_NOTIFICATION_ID, builder.build());
        } catch (SecurityException ignored) {
        }
    }

    private static String getTimeAt(JSONArray arr, int idx) {
        if (idx < 0 || idx >= arr.length()) return "--:--";
        JSONObject o = arr.optJSONObject(idx);
        return o != null ? o.optString("time", "--:--") : "--:--";
    }

    private static void populateSixColumns(
        Context context,
        RemoteViews views,
        String imsak,
        String gunes,
        String ogle,
        String ikindi,
        String aksam,
        String yatsi,
        String activeKey
    ) {
        int normalText = ContextCompat.getColor(context, R.color.mihrab_notif_text);
        int mutedText = ContextCompat.getColor(context, R.color.mihrab_notif_muted);
        int activeText = ContextCompat.getColor(context, R.color.mihrab_notif_active);
        int activeBg = ContextCompat.getColor(context, R.color.mihrab_notif_active_bg);

        bindCol(views, R.id.col_imsak, R.id.lbl_imsak, R.id.val_imsak, imsak, "imsak".equals(activeKey), normalText, mutedText, activeText, activeBg);
        bindCol(views, R.id.col_gunes, R.id.lbl_gunes, R.id.val_gunes, gunes, "gunes".equals(activeKey), normalText, mutedText, activeText, activeBg);
        bindCol(views, R.id.col_ogle, R.id.lbl_ogle, R.id.val_ogle, ogle, "ogle".equals(activeKey), normalText, mutedText, activeText, activeBg);
        bindCol(views, R.id.col_ikindi, R.id.lbl_ikindi, R.id.val_ikindi, ikindi, "ikindi".equals(activeKey), normalText, mutedText, activeText, activeBg);
        bindCol(views, R.id.col_aksam, R.id.lbl_aksam, R.id.val_aksam, aksam, "aksam".equals(activeKey), normalText, mutedText, activeText, activeBg);
        bindCol(views, R.id.col_yatsi, R.id.lbl_yatsi, R.id.val_yatsi, yatsi, "yatsi".equals(activeKey), normalText, mutedText, activeText, activeBg);
    }

    private static void bindCol(
        RemoteViews views,
        int colId,
        int lblId,
        int valId,
        String timeText,
        boolean isActive,
        int normalText,
        int mutedText,
        int activeText,
        int activeBg
    ) {
        views.setTextViewText(valId, timeText);
        views.setTextColor(lblId, isActive ? activeText : mutedText);
        views.setTextColor(valId, isActive ? activeText : normalText);
        views.setInt(colId, "setBackgroundColor", isActive ? activeBg : 0x00000000);
    }

    public static void postAlertNotification(Context context, String title, String body) {
        ensureChannels(context);
        if (!hasNotificationPermission(context)) return;

        Intent launchIntent = new Intent(context, LaunchRouterActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            1,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ALERT_ID)
            .setSmallIcon(R.drawable.ic_stat_mihrab)
            .setColor(0xFF0F6E56)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(contentIntent)
            .setAutoCancel(true)
            .setLocalOnly(false)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .extend(new NotificationCompat.WearableExtender())
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);

        try {
            int notifId = (int) (System.currentTimeMillis() % 100000) + 4000;
            NotificationManagerCompat.from(context).notify(notifId, builder.build());
        } catch (SecurityException ignored) {
        }
    }

    public static void postWatchSummaryNotification(Context context, String title, String body) {
        ensureChannels(context);
        if (!hasNotificationPermission(context)) return;

        Intent launchIntent = new Intent(context, LaunchRouterActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(
            context,
            3,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_WATCH_ID)
            .setSmallIcon(R.drawable.ic_stat_mihrab)
            .setColor(0xFF0F6E56)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(contentIntent)
            .setAutoCancel(true)
            .setOngoing(false)
            .setLocalOnly(false)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .extend(new NotificationCompat.WearableExtender())
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC);

        try {
            NotificationManagerCompat.from(context).notify(WATCH_NOTIFICATION_ID, builder.build());
        } catch (SecurityException ignored) {
        }
    }

    private static void scheduleAlarms(Context context, JSONObject data) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;

        long now = System.currentTimeMillis();
        boolean persistentEnabled = data.optBoolean("persistentEnabled", true);
        boolean alertsEnabled = data.optBoolean("alertsEnabled", true);
        boolean watchAlertsEnabled = data.optBoolean("watchAlertsEnabled", true);
        int leadMinutes = data.optInt("leadMinutes", 0);
        String locationName = data.optString("locationName", "İstanbul");
        JSONObject enabledPrayers = data.optJSONObject("enabledPrayers");
        JSONArray prayers = data.optJSONArray("prayers");
        if (prayers == null) return;

        int maxItems = Math.min(prayers.length(), 42);
        for (int i = 0; i < maxItems; i++) {
            JSONObject p = prayers.optJSONObject(i);
            if (p == null) continue;
            long epochMs = p.optLong("epochMs", 0L);
            String key = p.optString("key", "");
            String label = p.optString("label", "");
            String time = p.optString("time", "");

            // Sabit bildirim çubuğu güncelleme alarmı
            Intent refreshIntent = new Intent(context, PrayerAlarmReceiver.class);
            refreshIntent.putExtra("actionType", "refresh");
            PendingIntent refreshPi = PendingIntent.getBroadcast(
                context,
                ALARM_REFRESH_REQUEST_BASE + i,
                refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            am.cancel(refreshPi);

            boolean hasWidgets = hasActiveWidgets(context);
            if ((persistentEnabled || hasWidgets) && epochMs > now + 2000L) {
                setAllowIdleAlarm(am, epochMs + 1000L, refreshPi);
            }

            // Vakit uyarısı alarmı
            Intent alertIntent = new Intent(context, PrayerAlarmReceiver.class);
            alertIntent.putExtra("actionType", "alert");
            String alertTitle = leadMinutes > 0
                ? label + " vaktine " + leadMinutes + " dakika kaldı"
                : label + " Vakti Girdi";
            String alertBody = locationName + " için " + label + " vakti: " + time;
            alertIntent.putExtra("title", alertTitle);
            alertIntent.putExtra("body", alertBody);

            PendingIntent alertPi = PendingIntent.getBroadcast(
                context,
                ALARM_ALERT_REQUEST_BASE + i,
                alertIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            am.cancel(alertPi);

            boolean prayerChecked = enabledPrayers == null || enabledPrayers.optBoolean(key, true);
            long triggerMs = epochMs - ((long) leadMinutes * 60_000L);
            boolean primaryAlertScheduled = alertsEnabled && prayerChecked && triggerMs > now + 2000L;
            if (primaryAlertScheduled) {
                setAllowIdleAlarm(am, triggerMs, alertPi);
            }

            // Akıllı saat & bileklik özet aynalama alarmı (sesli uyarı kapalı olan vakitlerde de bileğe kısa özet düşer)
            Intent watchIntent = new Intent(context, PrayerAlarmReceiver.class);
            watchIntent.putExtra("actionType", "watch");
            JSONObject nextAfter = i + 1 < prayers.length() ? prayers.optJSONObject(i + 1) : null;
            String watchTitle = label + " " + time + " · " + locationName;
            String watchBody = nextAfter != null
                ? "Sıradaki: " + nextAfter.optString("label", "") + " " + nextAfter.optString("time", "")
                : locationName + " vakit özeti";
            watchIntent.putExtra("title", watchTitle);
            watchIntent.putExtra("body", watchBody);

            PendingIntent watchPi = PendingIntent.getBroadcast(
                context,
                ALARM_WATCH_REQUEST_BASE + i,
                watchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );
            am.cancel(watchPi);

            if (watchAlertsEnabled && !primaryAlertScheduled && epochMs > now + 2000L) {
                setAllowIdleAlarm(am, epochMs, watchPi);
            }
        }
    }

    private static void setAllowIdleAlarm(AlarmManager am, long triggerAtMillis, PendingIntent pi) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi);
        } else {
            am.set(AlarmManager.RTC_WAKEUP, triggerAtMillis, pi);
        }
    }
}
