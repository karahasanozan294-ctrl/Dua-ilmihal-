package com.mihrab.namazvakti;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

@CapacitorPlugin(
    name = "MihrabNotifications",
    permissions = {
        @Permission(
            strings = { Manifest.permission.POST_NOTIFICATIONS },
            alias = "notifications"
        )
    }
)
public class MihrabNotificationPlugin extends Plugin {
    private static volatile WeakReference<MihrabNotificationPlugin> activeInstance = new WeakReference<>(null);
    private static final Handler mainHandler = new Handler(Looper.getMainLooper());
    private static final ExecutorService audioDownloadExecutor = Executors.newSingleThreadExecutor();
    private static final AtomicBoolean audioDownloadCancelled = new AtomicBoolean(false);
    private static final AtomicInteger audioDownloadToken = new AtomicInteger(0);

    public static void dispatchQuranPlaybackState(
        boolean active,
        String targetId,
        boolean isPlaying,
        boolean isBuffering,
        double currentTimeSec,
        double durationSec,
        int repeatIteration,
        boolean isOfflineSource,
        String errorMessage
    ) {
        final MihrabNotificationPlugin instance = activeInstance.get();
        if (instance == null) return;
        mainHandler.post(() -> {
            try {
                JSObject ret = new JSObject();
                ret.put("active", active);
                ret.put("targetId", targetId);
                ret.put("isPlaying", isPlaying);
                ret.put("isBuffering", isBuffering);
                ret.put("currentTimeSec", currentTimeSec);
                ret.put("durationSec", durationSec);
                ret.put("repeatIteration", repeatIteration);
                ret.put("isOfflineSource", isOfflineSource);
                if (errorMessage != null && !errorMessage.isEmpty()) {
                    ret.put("error", errorMessage);
                }
                instance.notifyListeners("quranPlaybackState", ret);
            } catch (Throwable ignored) {
            }
        });
    }

    private static void dispatchDownloadProgress(
        String reciterId,
        int surahNumber,
        int completedTracks,
        int totalTracks
    ) {
        final MihrabNotificationPlugin instance = activeInstance.get();
        if (instance == null) return;
        mainHandler.post(() -> {
            try {
                JSObject ret = new JSObject();
                ret.put("reciterId", reciterId);
                ret.put("surahNumber", surahNumber);
                ret.put("completedTracks", completedTracks);
                ret.put("totalTracks", totalTracks);
                instance.notifyListeners("quranAudioDownloadProgress", ret);
            } catch (Throwable ignored) {
            }
        });
    }

    @Override
    public void load() {
        activeInstance = new WeakReference<>(this);
        PrayerBarHelper.ensureChannels(getContext());
        PrayerBarHelper.applyFromStorage(getContext());
        if (QuranPlaybackService.isSessionActive()) {
            QuranPlaybackService.emitCurrentStateNow();
        }
    }

    @PluginMethod
    public void getPermissionStatus(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("state", resolvePermissionString());
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            JSObject ret = new JSObject();
            ret.put("state", PrayerBarHelper.hasNotificationPermission(getContext()) ? "granted" : "denied");
            call.resolve(ret);
            return;
        }

        if (getPermissionState("notifications") == PermissionState.GRANTED) {
            JSObject ret = new JSObject();
            ret.put("state", "granted");
            call.resolve(ret);
            return;
        }

        requestPermissionForAlias("notifications", call, "notificationsPermsCallback");
    }

    @PermissionCallback
    private void notificationsPermsCallback(PluginCall call) {
        String status = resolvePermissionString();
        if ("granted".equals(status)) {
            PrayerBarHelper.applyFromStorage(getContext());
        }
        JSObject ret = new JSObject();
        ret.put("state", status);
        call.resolve(ret);
    }

    @PluginMethod
    public void syncPrayerSchedule(PluginCall call) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("persistentEnabled", call.getBoolean("persistentEnabled", true));
            payload.put("alertsEnabled", call.getBoolean("alertsEnabled", true));
            payload.put("watchAlertsEnabled", call.getBoolean("watchAlertsEnabled", true));
            payload.put("soundEnabled", call.getBoolean("soundEnabled", false));
            payload.put("leadMinutes", call.getInt("leadMinutes", 0));
            payload.put("locationName", call.getString("locationName", "İstanbul"));
            payload.put("dateLabel", call.getString("dateLabel", ""));
            payload.put("hijriLabel", call.getString("hijriLabel", ""));

            String prayersJson = call.getString("prayersJson", "[]");
            payload.put("prayers", new JSONArray(prayersJson));

            String enabledPrayersJson = call.getString("enabledPrayersJson", "{}");
            payload.put("enabledPrayers", new JSONObject(enabledPrayersJson));

            PrayerBarHelper.saveAndApplySchedule(getContext(), payload);

            JSObject ret = new JSObject();
            ret.put("applied", true);
            ret.put("permission", resolvePermissionString());
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Bildirim vakitleri kaydedilemedi: " + e.getMessage());
        }
    }

    @PluginMethod
    public void sendAlertNotification(PluginCall call) {
        String title = call.getString("title", "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması");
        String body = call.getString("body", "");
        PrayerBarHelper.postAlertNotification(getContext(), title, body);
        JSObject ret = new JSObject();
        ret.put("sent", PrayerBarHelper.hasNotificationPermission(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void sendWatchSummaryNotification(PluginCall call) {
        String title = call.getString("title", "Namaz Vakitleri · Saat Özeti");
        String body = call.getString("body", "");
        PrayerBarHelper.postWatchSummaryNotification(getContext(), title, body);
        JSObject ret = new JSObject();
        ret.put("sent", PrayerBarHelper.hasNotificationPermission(getContext()));
        call.resolve(ret);
    }

    @PluginMethod
    public void isWatchDevice(PluginCall call) {
        boolean hasWatchFeature = getContext()
            .getPackageManager()
            .hasSystemFeature(PackageManager.FEATURE_WATCH);
        int uiModeType = getContext().getResources().getConfiguration().uiMode
            & Configuration.UI_MODE_TYPE_MASK;
        boolean isWatchUiMode = uiModeType == Configuration.UI_MODE_TYPE_WATCH;
        JSObject ret = new JSObject();
        ret.put("isWatch", hasWatchFeature || isWatchUiMode);
        call.resolve(ret);
    }

    @PluginMethod
    public void isPinWidgetSupported(PluginCall call) {
        boolean supported = false;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            android.appwidget.AppWidgetManager awm =
                android.appwidget.AppWidgetManager.getInstance(getContext());
            supported = awm != null && awm.isRequestPinAppWidgetSupported();
        }
        JSObject ret = new JSObject();
        ret.put("supported", supported);
        call.resolve(ret);
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        String variant = call.getString("variant", "wide");
        JSObject ret = new JSObject();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            ret.put("requested", false);
            ret.put("reason", "unsupported_os");
            call.resolve(ret);
            return;
        }
        android.appwidget.AppWidgetManager awm =
            android.appwidget.AppWidgetManager.getInstance(getContext());
        if (awm == null || !awm.isRequestPinAppWidgetSupported()) {
            ret.put("requested", false);
            ret.put("reason", "unsupported_launcher");
            call.resolve(ret);
            return;
        }

        Class<?> providerCls = "compact".equals(variant)
            ? MihrabCompactWidgetProvider.class
            : MihrabPrayerWidgetProvider.class;
        android.content.ComponentName provider =
            new android.content.ComponentName(getContext(), providerCls);

        boolean ok = awm.requestPinAppWidget(provider, null, null);
        PrayerBarHelper.updateAllWidgets(getContext());
        ret.put("requested", ok);
        call.resolve(ret);
    }

    @PluginMethod
    public void startNativeQuranQueue(PluginCall call) {
        try {
            String tracksJson = call.getString("tracksJson", "[]");
            JSONArray arr = new JSONArray(tracksJson);
            List<QuranPlaybackService.TrackItem> list = new ArrayList<>();
            for (int i = 0; i < arr.length(); i++) {
                JSONObject obj = arr.optJSONObject(i);
                if (obj == null) continue;
                String id = obj.optString("id", "");
                String title = obj.optString("title", "Kur'an-ı Kerim");
                String url = obj.optString("url", "");
                String cacheKey = obj.optString("cacheKey", "");
                if (!id.isEmpty() && (!url.isEmpty() || !cacheKey.isEmpty())) {
                    list.add(new QuranPlaybackService.TrackItem(id, title, url, cacheKey));
                }
            }
            if (list.isEmpty()) {
                JSObject ret = new JSObject();
                ret.put("started", false);
                call.resolve(ret);
                return;
            }

            int startIndex = call.getInt("startIndex", 0);
            String artist = call.getString("artist", "Namaz Vakitleri Ve Kuran'ı Kerim");
            String album = call.getString("album", "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması");
            boolean autoContinue = call.getBoolean("autoContinue", true);
            String repeatMode = call.getString("repeatMode", "off");
            int repeatStartIndex = call.getInt("repeatStartIndex", 0);
            int repeatEndIndex = call.getInt("repeatEndIndex", 0);
            Float speedObj = call.getFloat("playbackSpeed", 1.0f);
            float speed = speedObj != null ? speedObj : 1.0f;

            QuranPlaybackService.startQueuePlayback(
                getContext(),
                list,
                startIndex,
                artist,
                album,
                autoContinue,
                repeatMode,
                repeatStartIndex,
                repeatEndIndex,
                speed
            );

            JSObject ret = new JSObject();
            ret.put("started", true);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("started", false);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void controlNativeQuran(PluginCall call) {
        try {
            String action = call.getString("action", "");
            if ("setConfig".equals(action)) {
                boolean autoContinue = call.getBoolean("autoContinue", true);
                String repeatMode = call.getString("repeatMode", "off");
                int repeatStartIndex = call.getInt("repeatStartIndex", 0);
                int repeatEndIndex = call.getInt("repeatEndIndex", 0);
                Float speedObj = call.getFloat("playbackSpeed", 1.0f);
                float speed = speedObj != null ? speedObj : 1.0f;
                QuranPlaybackService.updateConfigLive(
                    autoContinue,
                    repeatMode,
                    repeatStartIndex,
                    repeatEndIndex,
                    speed
                );
            } else if ("stop".equals(action)) {
                if (QuranPlaybackService.isSessionActive()) {
                    QuranPlaybackService.dispatchActionFromJs("stop");
                }
            } else {
                QuranPlaybackService.dispatchActionFromJs(action);
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("ok", false);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void downloadQuranSurahAudio(PluginCall call) {
        try {
            final String reciterId = call.getString("reciterId", "alafasy").replaceAll("[^a-zA-Z0-9_-]", "");
            final int surahNumber = call.getInt("surahNumber", 1);
            final String tracksJson = call.getString("tracksJson", "[]");
            final JSONArray arr = new JSONArray(tracksJson);
            final int myToken = audioDownloadToken.incrementAndGet();
            audioDownloadCancelled.set(false);

            audioDownloadExecutor.execute(() -> {
                int completed = 0;
                int failed = 0;
                int total = arr.length();
                boolean wasCancelled = false;

                for (int i = 0; i < total; i++) {
                    if (audioDownloadCancelled.get() || audioDownloadToken.get() != myToken) {
                        wasCancelled = true;
                        break;
                    }
                    JSONObject obj = arr.optJSONObject(i);
                    if (obj == null) continue;
                    String cacheKey = obj.optString("cacheKey", "");
                    String trackUrl = obj.optString("url", "");
                    File destFile = QuranPlaybackService.getCachedAudioFile(getContext(), cacheKey);
                    if (destFile == null || trackUrl.isEmpty()) {
                        failed++;
                        continue;
                    }
                    File parentDir = destFile.getParentFile();
                    if (parentDir != null && !parentDir.exists()) {
                        parentDir.mkdirs();
                    }

                    if (destFile.isFile() && destFile.length() > 512L) {
                        completed++;
                        dispatchDownloadProgress(reciterId, surahNumber, completed, total);
                        continue;
                    }

                    File tmpFile = new File(parentDir, destFile.getName() + ".tmp");
                    HttpURLConnection conn = null;
                    boolean ok = false;
                    try {
                        URL urlObj = new URL(trackUrl);
                        conn = (HttpURLConnection) urlObj.openConnection();
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setInstanceFollowRedirects(true);
                        conn.setRequestProperty("User-Agent", "MihrabAndroid/1.0");
                        conn.connect();

                        int code = conn.getResponseCode();
                        if (code >= 200 && code < 300) {
                            try (
                                InputStream in = new BufferedInputStream(conn.getInputStream());
                                FileOutputStream out = new FileOutputStream(tmpFile)
                            ) {
                                byte[] buf = new byte[16384];
                                int read;
                                long totalRead = 0L;
                                while ((read = in.read(buf)) != -1) {
                                    if (audioDownloadCancelled.get() || audioDownloadToken.get() != myToken) {
                                        wasCancelled = true;
                                        break;
                                    }
                                    out.write(buf, 0, read);
                                    totalRead += read;
                                }
                                out.flush();
                                if (!wasCancelled && totalRead > 512L) {
                                    ok = true;
                                }
                            }
                        }
                    } catch (Throwable ignored) {
                        ok = false;
                    } finally {
                        if (conn != null) {
                            try {
                                conn.disconnect();
                            } catch (Throwable ignored) {
                            }
                        }
                    }

                    if (wasCancelled) {
                        if (tmpFile.exists()) tmpFile.delete();
                        break;
                    }

                    if (ok && tmpFile.isFile()) {
                        if (destFile.exists()) destFile.delete();
                        if (tmpFile.renameTo(destFile)) {
                            completed++;
                        } else {
                            tmpFile.delete();
                            failed++;
                        }
                    } else {
                        if (tmpFile.exists()) tmpFile.delete();
                        failed++;
                    }
                    dispatchDownloadProgress(reciterId, surahNumber, completed, total);
                }

                JSObject ret = new JSObject();
                ret.put("completed", !wasCancelled && failed == 0);
                ret.put("cancelled", wasCancelled);
                ret.put("completedTracks", completed);
                ret.put("totalTracks", total);
                ret.put("failedTracks", failed);
                call.resolve(ret);
            });
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("completed", false);
            ret.put("cancelled", false);
            ret.put("completedTracks", 0);
            ret.put("totalTracks", 0);
            ret.put("failedTracks", 1);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void cancelQuranAudioDownload(PluginCall call) {
        audioDownloadCancelled.set(true);
        audioDownloadToken.incrementAndGet();
        JSObject ret = new JSObject();
        ret.put("cancelled", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void getQuranOfflineAudioStatus(PluginCall call) {
        try {
            String reciterId = call.getString("reciterId", "alafasy").replaceAll("[^a-zA-Z0-9_-]", "");
            String countsJson = call.getString("surahAyahCountsJson", "[]");
            JSONArray countsArr = new JSONArray(countsJson);

            File baseDir = new File(getContext().getFilesDir(), "quran_audio");
            long totalBytesAllReciters = 0L;
            long reciterBytes = 0L;
            int totalTracks = 0;

            Map<Integer, Set<Integer>> surahMap = new HashMap<>();

            if (baseDir.isDirectory()) {
                File[] reciterDirs = baseDir.listFiles();
                if (reciterDirs != null) {
                    for (File rDir : reciterDirs) {
                        if (!rDir.isDirectory()) continue;
                        boolean isSelected = reciterId.equals(rDir.getName());
                        File[] files = rDir.listFiles();
                        if (files == null) continue;
                        for (File f : files) {
                            if (!f.isFile()) continue;
                            String name = f.getName();
                            if (!name.endsWith(".mp3")) continue;
                            long len = f.length();
                            if (len <= 512L) continue;
                            totalBytesAllReciters += len;
                            if (isSelected) {
                                reciterBytes += len;
                                totalTracks++;
                                if (name.length() >= 10) {
                                    try {
                                        int sNum = Integer.parseInt(name.substring(0, 3));
                                        int aNum = Integer.parseInt(name.substring(3, 6));
                                        if (sNum >= 1 && sNum <= 114 && aNum >= 1) {
                                            Set<Integer> set = surahMap.get(sNum);
                                            if (set == null) {
                                                set = new HashSet<>();
                                                surahMap.put(sNum, set);
                                            }
                                            set.add(aNum);
                                        }
                                    } catch (NumberFormatException ignored) {
                                    }
                                }
                            }
                        }
                    }
                }
            }

            JSONArray downloadedSurahs = new JSONArray();
            JSONArray partialSurahs = new JSONArray();
            JSONObject surahTrackCounts = new JSONObject();

            int limit = Math.min(114, countsArr.length());
            for (int s = 1; s <= limit; s++) {
                int expected = countsArr.optInt(s - 1, 0);
                Set<Integer> set = surahMap.get(s);
                int cnt = set != null ? set.size() : 0;
                if (cnt > 0) {
                    surahTrackCounts.put(String.valueOf(s), cnt);
                    if (expected > 0 && cnt >= expected) {
                        downloadedSurahs.put(s);
                    } else {
                        partialSurahs.put(s);
                    }
                }
            }

            JSObject ret = new JSObject();
            ret.put("reciterId", reciterId);
            ret.put("downloadedSurahs", downloadedSurahs);
            ret.put("partialSurahs", partialSurahs);
            ret.put("surahTrackCounts", surahTrackCounts);
            ret.put("totalTracks", totalTracks);
            ret.put("reciterBytes", reciterBytes);
            ret.put("totalBytesAllReciters", totalBytesAllReciters);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("downloadedSurahs", new JSONArray());
            ret.put("partialSurahs", new JSONArray());
            ret.put("surahTrackCounts", new JSONObject());
            ret.put("totalTracks", 0);
            ret.put("reciterBytes", 0L);
            ret.put("totalBytesAllReciters", 0L);
            call.resolve(ret);
        }
    }

    @PluginMethod
    public void deleteQuranOfflineAudio(PluginCall call) {
        try {
            String reciterId = call.getString("reciterId", "");
            int surahNumber = call.getInt("surahNumber", 0);
            File baseDir = new File(getContext().getFilesDir(), "quran_audio");
            if ("__ALL__".equals(reciterId)) {
                deleteDirectoryRecursive(baseDir);
            } else {
                String safeReciter = reciterId.replaceAll("[^a-zA-Z0-9_-]", "");
                if (!safeReciter.isEmpty()) {
                    File rDir = new File(baseDir, safeReciter);
                    if (rDir.isDirectory()) {
                        if (surahNumber > 0) {
                            String prefix = String.format(Locale.US, "%03d", surahNumber);
                            File[] files = rDir.listFiles();
                            if (files != null) {
                                for (File f : files) {
                                    if (f.isFile() && f.getName().startsWith(prefix)) {
                                        f.delete();
                                    }
                                }
                            }
                        } else {
                            deleteDirectoryRecursive(rDir);
                        }
                    }
                }
            }
            JSObject ret = new JSObject();
            ret.put("deleted", true);
            call.resolve(ret);
        } catch (Exception e) {
            JSObject ret = new JSObject();
            ret.put("deleted", false);
            call.resolve(ret);
        }
    }

    private static void deleteDirectoryRecursive(File dir) {
        if (dir == null || !dir.exists()) return;
        File[] children = dir.listFiles();
        if (children != null) {
            for (File c : children) {
                if (c.isDirectory()) {
                    deleteDirectoryRecursive(c);
                } else {
                    c.delete();
                }
            }
        }
        dir.delete();
    }

    private String resolvePermissionString() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            PermissionState ps = getPermissionState("notifications");
            if (ps == PermissionState.GRANTED && PrayerBarHelper.hasNotificationPermission(getContext())) {
                return "granted";
            }
            if (ps == PermissionState.DENIED) {
                return "denied";
            }
            return "default";
        }
        return PrayerBarHelper.hasNotificationPermission(getContext()) ? "granted" : "denied";
    }
}
