package com.mihrab.namazvakti;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.media.app.NotificationCompat.MediaStyle;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class QuranPlaybackService extends Service {
    public static final String ACTION_START_QUEUE = "com.mihrab.namazvakti.QURAN_START_QUEUE";
    public static final String ACTION_PREV = "com.mihrab.namazvakti.QURAN_PREV";
    public static final String ACTION_TOGGLE = "com.mihrab.namazvakti.QURAN_TOGGLE";
    public static final String ACTION_PLAY = "com.mihrab.namazvakti.QURAN_PLAY";
    public static final String ACTION_PAUSE = "com.mihrab.namazvakti.QURAN_PAUSE";
    public static final String ACTION_NEXT = "com.mihrab.namazvakti.QURAN_NEXT";
    public static final String ACTION_STOP = "com.mihrab.namazvakti.QURAN_STOP";
    public static final String ACTION_STOP_SERVICE = "com.mihrab.namazvakti.QURAN_STOP_SERVICE";

    public static final String CHANNEL_QURAN_ID = "mihrab_quran_playback";
    public static final int QURAN_NOTIFICATION_ID = 1003;

    public static class TrackItem {
        public final String id;
        public final String title;
        public final String url;
        public final String cacheKey;

        public TrackItem(String id, String title, String url, String cacheKey) {
            this.id = id;
            this.title = title;
            this.url = url;
            this.cacheKey = cacheKey != null ? cacheKey : "";
        }
    }

    @Nullable
    public static File getCachedAudioFile(Context context, @Nullable String cacheKey) {
        if (context == null || cacheKey == null || cacheKey.isEmpty()) return null;
        int slash = cacheKey.indexOf('/');
        if (slash <= 0 || slash >= cacheKey.length() - 1) return null;
        String rawReciter = cacheKey.substring(0, slash).replaceAll("[^a-zA-Z0-9_-]", "");
        String rawTrack = cacheKey.substring(slash + 1).replaceAll("[^a-zA-Z0-9_-]", "");
        if (rawReciter.isEmpty() || rawTrack.isEmpty()) return null;
        File dir = new File(new File(context.getFilesDir(), "quran_audio"), rawReciter);
        return new File(dir, rawTrack + ".mp3");
    }

    private static volatile boolean sessionActive = false;
    private static volatile QuranPlaybackService activeService = null;

    // Shared in-process handoff from MihrabNotificationPlugin (avoids Binder size limits)
    private static final List<TrackItem> pendingTracks = new ArrayList<>();
    private static int pendingStartIndex = 0;
    private static String pendingArtist = "Namaz Vakitleri Ve Kuran'ı Kerim";
    private static String pendingAlbum = "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması";
    private static boolean pendingAutoContinue = true;
    private static String pendingRepeatMode = "off";
    private static int pendingRepeatStartIndex = 0;
    private static int pendingRepeatEndIndex = 0;
    private static float pendingSpeed = 1.0f;

    public static boolean isSessionActive() {
        return sessionActive;
    }

    public static void startQueuePlayback(
        Context context,
        List<TrackItem> tracks,
        int startIndex,
        String artist,
        String album,
        boolean autoContinue,
        String repeatMode,
        int repeatStartIndex,
        int repeatEndIndex,
        float speed
    ) {
        synchronized (pendingTracks) {
            pendingTracks.clear();
            pendingTracks.addAll(tracks);
            pendingStartIndex = Math.max(0, Math.min(tracks.size() - 1, startIndex));
            pendingArtist = (artist != null && !artist.isEmpty()) ? artist : "Namaz Vakitleri Ve Kuran'ı Kerim";
            pendingAlbum = (album != null && !album.isEmpty()) ? album : "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması";
            pendingAutoContinue = autoContinue;
            pendingRepeatMode = repeatMode != null ? repeatMode : "off";
            pendingRepeatStartIndex = Math.max(0, Math.min(tracks.size() - 1, repeatStartIndex));
            pendingRepeatEndIndex = Math.max(0, Math.min(tracks.size() - 1, repeatEndIndex));
            pendingSpeed = speed > 0.25f ? speed : 1.0f;
        }

        Intent intent = new Intent(context, QuranPlaybackService.class);
        intent.setAction(ACTION_START_QUEUE);
        ContextCompat.startForegroundService(context, intent);
    }

    public static void updateConfigLive(
        boolean autoContinue,
        String repeatMode,
        int repeatStartIndex,
        int repeatEndIndex,
        float speed
    ) {
        QuranPlaybackService svc = activeService;
        if (svc == null) return;
        svc.mainHandler.post(() -> svc.applyLiveConfig(autoContinue, repeatMode, repeatStartIndex, repeatEndIndex, speed));
    }

    public static void dispatchActionFromJs(String action) {
        QuranPlaybackService svc = activeService;
        if (svc == null || action == null) return;
        svc.mainHandler.post(() -> {
            switch (action) {
                case "play":
                    svc.resumePlayback();
                    break;
                case "pause":
                    svc.pausePlayback(false);
                    break;
                case "prev":
                    svc.stepTrack(-1);
                    break;
                case "next":
                    svc.stepTrack(1);
                    break;
                case "stop":
                    svc.stopServiceCleanly(true);
                    break;
            }
        });
    }

    public static void emitCurrentStateNow() {
        QuranPlaybackService svc = activeService;
        if (svc == null) return;
        svc.mainHandler.post(() -> svc.emitStateToPlugin(null));
    }

    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private MediaSessionCompat mediaSession;
    private MediaPlayer mediaPlayer;
    private PowerManager.WakeLock wakeLock;
    private WifiManager.WifiLock wifiLock;
    private AudioManager audioManager;
    private AudioFocusRequest audioFocusRequest;
    private BroadcastReceiver noisyReceiver;
    private boolean noisyReceiverRegistered = false;
    private Bitmap appArtwork;

    private final List<TrackItem> queue = new ArrayList<>();
    private int currentIndex = 0;
    private String currentArtist = "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması";
    private String currentAlbum = "Namaz Vakitleri Ve Kuran'ı Kerim Uygulaması";
    private boolean autoContinue = true;
    private String repeatMode = "off";
    private int repeatStartIndex = 0;
    private int repeatEndIndex = 0;
    private float playbackSpeed = 1.0f;
    private int repeatIteration = 1;

    private boolean isPlaying = false;
    private boolean desiredPlaying = false;
    private boolean isPrepared = false;
    private boolean isBuffering = false;
    private boolean currentSourceOffline = false;
    private boolean pausedByTransientFocus = false;
    private int currentDurationMs = 0;
    private int playbackToken = 0;
    private int retryCount = 0;
    private long lastSessionSyncMs = 0L;

    private final Runnable progressTickRunnable = new Runnable() {
        @Override
        public void run() {
            if (!sessionActive || !isPrepared || !isPlaying || mediaPlayer == null) {
                return;
            }
            emitStateToPlugin(null);
            long now = System.currentTimeMillis();
            if (now - lastSessionSyncMs >= 1000L) {
                lastSessionSyncMs = now;
                updatePlaybackStateOnly();
            }
            mainHandler.postDelayed(this, 250L);
        }
    };

    private Runnable pendingRetryRunnable = null;

    private final AudioManager.OnAudioFocusChangeListener focusListener = focusChange -> {
        if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT
                || focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
            if (isPlaying) {
                pausedByTransientFocus = true;
                pausePlayback(true);
            }
        } else if (focusChange == AudioManager.AUDIOFOCUS_LOSS) {
            pausedByTransientFocus = false;
            if (isPlaying) {
                pausePlayback(false);
            }
        } else if (focusChange == AudioManager.AUDIOFOCUS_GAIN) {
            if (pausedByTransientFocus && sessionActive && !isPlaying) {
                pausedByTransientFocus = false;
                resumePlayback();
            }
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        activeService = this;
        ensureChannel();
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);

        try {
            appArtwork = BitmapFactory.decodeResource(getResources(), R.mipmap.ic_launcher);
        } catch (Throwable ignored) {
            appArtwork = null;
        }

        mediaSession = new MediaSessionCompat(this, "MihrabQuranMedia");
        mediaSession.setCallback(new MediaSessionCompat.Callback() {
            @Override
            public void onPlay() {
                resumePlayback();
            }

            @Override
            public void onPause() {
                pausePlayback(false);
            }

            @Override
            public void onSkipToPrevious() {
                stepTrack(-1);
            }

            @Override
            public void onSkipToNext() {
                stepTrack(1);
            }

            @Override
            public void onSeekTo(long pos) {
                if (mediaPlayer != null && isPrepared) {
                    try {
                        mediaPlayer.seekTo((int) Math.max(0L, pos));
                        updatePlaybackStateOnly();
                        emitStateToPlugin(null);
                    } catch (Throwable ignored) {
                    }
                }
            }

            @Override
            public void onStop() {
                stopServiceCleanly(true);
            }
        });
        mediaSession.setActive(true);

        noisyReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (intent != null && AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction())) {
                    if (isPlaying) {
                        pausePlayback(false);
                    }
                }
            }
        };
        IntentFilter noisyFilter = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(noisyReceiver, noisyFilter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            registerReceiver(noisyReceiver, noisyFilter);
        }
        noisyReceiverRegistered = true;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) {
            return START_NOT_STICKY;
        }

        String action = intent.getAction();
        if (ACTION_STOP_SERVICE.equals(action) || ACTION_STOP.equals(action)) {
            stopServiceCleanly(true);
            return START_NOT_STICKY;
        }
        if (ACTION_PREV.equals(action)) {
            stepTrack(-1);
            return START_STICKY;
        }
        if (ACTION_NEXT.equals(action)) {
            stepTrack(1);
            return START_STICKY;
        }
        if (ACTION_PLAY.equals(action)) {
            resumePlayback();
            return START_STICKY;
        }
        if (ACTION_PAUSE.equals(action)) {
            pausePlayback(false);
            return START_STICKY;
        }
        if (ACTION_TOGGLE.equals(action)) {
            if (isPlaying || desiredPlaying) {
                pausePlayback(false);
            } else {
                resumePlayback();
            }
            return START_STICKY;
        }

        // ACTION_START_QUEUE
        synchronized (pendingTracks) {
            if (pendingTracks.isEmpty()) {
                stopServiceCleanly(false);
                return START_NOT_STICKY;
            }
            queue.clear();
            queue.addAll(pendingTracks);
            currentIndex = Math.max(0, Math.min(queue.size() - 1, pendingStartIndex));
            currentArtist = pendingArtist;
            currentAlbum = pendingAlbum;
            autoContinue = pendingAutoContinue;
            repeatMode = pendingRepeatMode;
            repeatStartIndex = Math.max(0, Math.min(queue.size() - 1, pendingRepeatStartIndex));
            repeatEndIndex = Math.max(0, Math.min(queue.size() - 1, pendingRepeatEndIndex));
            playbackSpeed = pendingSpeed;
        }

        sessionActive = true;
        repeatIteration = 1;
        pausedByTransientFocus = false;
        loadTrack(currentIndex, false);
        return START_STICKY;
    }

    private void applyLiveConfig(
        boolean newAutoContinue,
        String newRepeatMode,
        int newRepeatStartIndex,
        int newRepeatEndIndex,
        float newSpeed
    ) {
        this.autoContinue = newAutoContinue;
        this.repeatMode = newRepeatMode != null ? newRepeatMode : "off";
        if (!queue.isEmpty()) {
            this.repeatStartIndex = Math.max(0, Math.min(queue.size() - 1, newRepeatStartIndex));
            this.repeatEndIndex = Math.max(0, Math.min(queue.size() - 1, newRepeatEndIndex));
        }
        if (newSpeed > 0.25f) {
            this.playbackSpeed = newSpeed;
            if (mediaPlayer != null && isPrepared && isPlaying) {
                applySpeedToPlayer(mediaPlayer);
                updatePlaybackStateOnly();
            }
        }
    }

    private void loadTrack(int index, boolean preserveRepeatCount) {
        if (queue.isEmpty() || index < 0 || index >= queue.size()) {
            stopServiceCleanly(true);
            return;
        }

        if (pendingRetryRunnable != null) {
            mainHandler.removeCallbacks(pendingRetryRunnable);
            pendingRetryRunnable = null;
        }
        mainHandler.removeCallbacks(progressTickRunnable);

        playbackToken++;
        final int token = playbackToken;

        currentIndex = index;
        if (!preserveRepeatCount) {
            repeatIteration = 1;
        }
        if (!preserveRepeatCount) {
            retryCount = 0;
        }

        isPrepared = false;
        isPlaying = true;
        desiredPlaying = true;
        isBuffering = true;
        currentDurationMs = 0;
        pausedByTransientFocus = false;

        TrackItem item = queue.get(currentIndex);
        File localAudioFile = getCachedAudioFile(this, item.cacheKey);
        boolean isLocalOffline = localAudioFile != null && localAudioFile.isFile() && localAudioFile.length() > 512L;
        currentSourceOffline = isLocalOffline;

        requestAudioFocus();
        updateLocks(true, !isLocalOffline);
        updateNotificationAndSession();
        emitStateToPlugin(null);

        try {
            if (mediaPlayer == null) {
                mediaPlayer = new MediaPlayer();
            } else {
                mediaPlayer.reset();
            }

            mediaPlayer.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            );
            mediaPlayer.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            mediaPlayer.setDataSource(isLocalOffline ? localAudioFile.getAbsolutePath() : item.url);

            mediaPlayer.setOnPreparedListener(mp -> {
                if (token != playbackToken || !sessionActive) return;
                isPrepared = true;
                isBuffering = false;
                retryCount = 0;
                currentDurationMs = Math.max(0, mp.getDuration());
                if (desiredPlaying) {
                    if (Math.abs(playbackSpeed - 1.0f) > 0.01f) {
                        applySpeedToPlayer(mp);
                    }
                    mp.start();
                    isPlaying = true;
                    scheduleProgressTick();
                } else {
                    isPlaying = false;
                }
                updateNotificationAndSession();
                emitStateToPlugin(null);
            });

            mediaPlayer.setOnCompletionListener(mp -> {
                if (token != playbackToken || !sessionActive) return;
                mainHandler.removeCallbacks(progressTickRunnable);
                handleTrackCompleted();
            });

            mediaPlayer.setOnInfoListener((mp, what, extra) -> {
                if (token != playbackToken || !sessionActive) return false;
                if (what == MediaPlayer.MEDIA_INFO_BUFFERING_START) {
                    isBuffering = true;
                    emitStateToPlugin(null);
                } else if (what == MediaPlayer.MEDIA_INFO_BUFFERING_END) {
                    isBuffering = false;
                    emitStateToPlugin(null);
                }
                return false;
            });

            mediaPlayer.setOnErrorListener((mp, what, extra) -> {
                if (token != playbackToken || !sessionActive) return true;
                mainHandler.removeCallbacks(progressTickRunnable);
                if (!isLocalOffline && retryCount < 1) {
                    retryCount++;
                    final int retryIdx = currentIndex;
                    pendingRetryRunnable = () -> {
                        if (token == playbackToken && sessionActive) {
                            loadTrack(retryIdx, true);
                        }
                    };
                    mainHandler.postDelayed(pendingRetryRunnable, 1200L);
                    return true;
                }
                emitStateToPlugin(
                    isLocalOffline
                        ? "İndirilen ses dosyası okunamadı. Sureyi yeniden indirebilirsiniz."
                        : "Ses dosyası yüklenemedi. İnternet bağlantınızı kontrol edin veya sureyi cihazınıza indirin."
                );
                stopServiceCleanly(true);
                return true;
            });

            mediaPlayer.prepareAsync();
        } catch (Throwable e) {
            emitStateToPlugin("Ses dosyası başlatılamadı.");
            stopServiceCleanly(true);
        }
    }

    private void handleTrackCompleted() {
        if (queue.isEmpty()) {
            stopServiceCleanly(true);
            return;
        }

        TrackItem current = queue.get(currentIndex);
        if ("besmele".equals(current.id)) {
            int firstTargetIdx = "range".equals(repeatMode)
                ? Math.max(0, Math.min(queue.size() - 1, Math.min(repeatStartIndex, repeatEndIndex)))
                : findAyahOneIndex();
            if (firstTargetIdx >= 0 && firstTargetIdx < queue.size()) {
                loadTrack(firstTargetIdx, false);
                return;
            }
        }

        if ("ayah-inf".equals(repeatMode)) {
            repeatIteration++;
            loadTrack(currentIndex, true);
            return;
        }

        if ("ayah-3".equals(repeatMode) || "ayah-5".equals(repeatMode)) {
            int maxReps = "ayah-3".equals(repeatMode) ? 3 : 5;
            if (repeatIteration < maxReps) {
                repeatIteration++;
                loadTrack(currentIndex, true);
                return;
            }
            repeatIteration = 1;
        }

        if ("range".equals(repeatMode)) {
            int start = Math.max(0, Math.min(queue.size() - 1, Math.min(repeatStartIndex, repeatEndIndex)));
            int end = Math.max(0, Math.min(queue.size() - 1, Math.max(repeatStartIndex, repeatEndIndex)));
            int nextInRange = currentIndex + 1;
            if (nextInRange >= start && nextInRange <= end) {
                loadTrack(nextInRange, true);
            } else {
                repeatIteration++;
                loadTrack(start, true);
            }
            return;
        }

        if (autoContinue && currentIndex + 1 < queue.size()) {
            loadTrack(currentIndex + 1, false);
            return;
        }

        stopServiceCleanly(true);
    }

    private int findAyahOneIndex() {
        for (int i = 0; i < queue.size(); i++) {
            if ("1".equals(queue.get(i).id)) {
                return i;
            }
        }
        return Math.min(queue.size() - 1, currentIndex + 1);
    }

    private void pausePlayback(boolean fromTransientFocus) {
        if (!sessionActive) return;
        desiredPlaying = false;
        isPlaying = false;
        if (!fromTransientFocus) {
            pausedByTransientFocus = false;
        }
        mainHandler.removeCallbacks(progressTickRunnable);
        if (mediaPlayer != null && isPrepared) {
            try {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.pause();
                }
            } catch (Throwable ignored) {
            }
        }
        updateLocks(false, false);
        updateNotificationAndSession();
        emitStateToPlugin(null);
    }

    private void resumePlayback() {
        if (!sessionActive) return;
        desiredPlaying = true;
        pausedByTransientFocus = false;
        requestAudioFocus();
        updateLocks(true, !currentSourceOffline);

        if (mediaPlayer != null && isPrepared) {
            try {
                if (Math.abs(playbackSpeed - 1.0f) > 0.01f) {
                    applySpeedToPlayer(mediaPlayer);
                }
                mediaPlayer.start();
                isPlaying = true;
                scheduleProgressTick();
            } catch (Throwable e) {
                loadTrack(currentIndex, true);
                return;
            }
        } else if (!isBuffering) {
            loadTrack(currentIndex, true);
            return;
        } else {
            isPlaying = true;
        }

        updateNotificationAndSession();
        emitStateToPlugin(null);
    }

    private void stepTrack(int direction) {
        if (!sessionActive || queue.isEmpty()) return;
        int targetIdx = currentIndex + direction;
        if (targetIdx < 0 || targetIdx >= queue.size()) return;
        loadTrack(targetIdx, false);
    }

    private void applySpeedToPlayer(MediaPlayer mp) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                PlaybackParams params = mp.getPlaybackParams();
                params.setSpeed(playbackSpeed);
                mp.setPlaybackParams(params);
            } catch (Throwable ignored) {
            }
        }
    }

    private void scheduleProgressTick() {
        mainHandler.removeCallbacks(progressTickRunnable);
        mainHandler.postDelayed(progressTickRunnable, 250L);
    }

    private void emitStateToPlugin(@Nullable String errorMessage) {
        if (!sessionActive || queue.isEmpty() || currentIndex < 0 || currentIndex >= queue.size()) {
            MihrabNotificationPlugin.dispatchQuranPlaybackState(
                false, null, false, false, 0.0, 0.0, 1, false, errorMessage
            );
            return;
        }
        TrackItem item = queue.get(currentIndex);
        double posSec = 0.0;
        double durSec = currentDurationMs / 1000.0;
        if (mediaPlayer != null && isPrepared) {
            try {
                posSec = Math.max(0, mediaPlayer.getCurrentPosition()) / 1000.0;
                durSec = Math.max(0, mediaPlayer.getDuration()) / 1000.0;
            } catch (Throwable ignored) {
            }
        }
        MihrabNotificationPlugin.dispatchQuranPlaybackState(
            true,
            item.id,
            desiredPlaying && (isPlaying || isBuffering),
            isBuffering,
            posSec,
            durSec,
            repeatIteration,
            currentSourceOffline,
            errorMessage
        );
    }

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(
                CHANNEL_QURAN_ID,
                "Kur'an-ı Kerim Sesli Oynatıcı",
                NotificationManager.IMPORTANCE_LOW
            );
            ch.setDescription("Ekran kilitliyken Kur'an-ı Kerim tilavetini sürdürür ve bildirim çubuğunda oynatma kontrollerini gösterir.");
            ch.setShowBadge(false);
            ch.setSound(null, null);
            ch.enableVibration(false);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
    }

    private void requestAudioFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (audioFocusRequest == null) {
                    AudioAttributes attrs = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                    audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                        .setAudioAttributes(attrs)
                        .setOnAudioFocusChangeListener(focusListener)
                        .setAcceptsDelayedFocusGain(true)
                        .build();
                }
                audioManager.requestAudioFocus(audioFocusRequest);
            } else {
                audioManager.requestAudioFocus(
                    focusListener,
                    AudioManager.STREAM_MUSIC,
                    AudioManager.AUDIOFOCUS_GAIN
                );
            }
        } catch (Throwable ignored) {
        }
    }

    private void abandonAudioFocus() {
        if (audioManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && audioFocusRequest != null) {
                audioManager.abandonAudioFocusRequest(audioFocusRequest);
            } else {
                audioManager.abandonAudioFocus(focusListener);
            }
        } catch (Throwable ignored) {
        }
    }

    private void updateLocks(boolean active, boolean holdWifiLock) {
        try {
            if (active) {
                if (wakeLock == null) {
                    PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                    if (pm != null) {
                        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Mihrab:QuranPlaybackWakeLock");
                        wakeLock.setReferenceCounted(false);
                    }
                }
                if (wakeLock != null && !wakeLock.isHeld()) {
                    wakeLock.acquire(4 * 60 * 60 * 1000L);
                }

                if (holdWifiLock) {
                    if (wifiLock == null) {
                        WifiManager wm = (WifiManager) getApplicationContext().getSystemService(Context.WIFI_SERVICE);
                        if (wm != null) {
                            int mode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                                ? WifiManager.WIFI_MODE_FULL_LOW_LATENCY
                                : WifiManager.WIFI_MODE_FULL_HIGH_PERF;
                            wifiLock = wm.createWifiLock(mode, "Mihrab:QuranWifiLock");
                            wifiLock.setReferenceCounted(false);
                        }
                    }
                    if (wifiLock != null && !wifiLock.isHeld()) {
                        wifiLock.acquire();
                    }
                } else if (wifiLock != null && wifiLock.isHeld()) {
                    wifiLock.release();
                }
            } else {
                if (wakeLock != null && wakeLock.isHeld()) {
                    wakeLock.release();
                }
                if (wifiLock != null && wifiLock.isHeld()) {
                    wifiLock.release();
                }
            }
        } catch (Throwable ignored) {
        }
    }

    private PendingIntent serviceActionIntent(String action, int requestCode) {
        Intent i = new Intent(this, QuranPlaybackService.class);
        i.setAction(action);
        return PendingIntent.getService(
            this,
            requestCode,
            i,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    private void updatePlaybackStateOnly() {
        if (mediaSession == null) return;
        boolean hasPrev = currentIndex > 0;
        boolean hasNext = currentIndex + 1 < queue.size();

        long actions = PlaybackStateCompat.ACTION_PLAY
            | PlaybackStateCompat.ACTION_PAUSE
            | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_STOP
            | PlaybackStateCompat.ACTION_SEEK_TO;
        if (hasPrev) actions |= PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS;
        if (hasNext) actions |= PlaybackStateCompat.ACTION_SKIP_TO_NEXT;

        int state = isBuffering
            ? PlaybackStateCompat.STATE_BUFFERING
            : (desiredPlaying ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED);

        long pos = PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN;
        if (mediaPlayer != null && isPrepared) {
            try {
                pos = Math.max(0L, mediaPlayer.getCurrentPosition());
            } catch (Throwable ignored) {
            }
        }

        mediaSession.setPlaybackState(
            new PlaybackStateCompat.Builder()
                .setActions(actions)
                .setState(state, pos, desiredPlaying ? playbackSpeed : 0.0f)
                .build()
        );
    }

    private void updateNotificationAndSession() {
        String title = (!queue.isEmpty() && currentIndex >= 0 && currentIndex < queue.size())
            ? queue.get(currentIndex).title
            : "Kur'an-ı Kerim";

        if (mediaSession != null) {
            MediaMetadataCompat.Builder metaBuilder = new MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, currentArtist)
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, currentAlbum)
                .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_DISPLAY_SUBTITLE, currentArtist);
            if (currentDurationMs > 0) {
                metaBuilder.putLong(MediaMetadataCompat.METADATA_KEY_DURATION, currentDurationMs);
            }
            if (appArtwork != null) {
                metaBuilder.putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, appArtwork);
            }
            mediaSession.setMetadata(metaBuilder.build());
            updatePlaybackStateOnly();
        }

        Intent launchIntent = new Intent(this, LaunchRouterActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent launchPi = PendingIntent.getActivity(
            this,
            6001,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        PendingIntent prevPi = serviceActionIntent(ACTION_PREV, 6002);
        PendingIntent togglePi = serviceActionIntent(ACTION_TOGGLE, 6003);
        PendingIntent nextPi = serviceActionIntent(ACTION_NEXT, 6004);
        PendingIntent stopPi = serviceActionIntent(ACTION_STOP, 6005);

        int toggleIcon = desiredPlaying
            ? android.R.drawable.ic_media_pause
            : android.R.drawable.ic_media_play;
        String toggleLabel = desiredPlaying ? "Duraklat" : "Oynat";

        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_QURAN_ID)
            .setSmallIcon(R.drawable.ic_stat_mihrab)
            .setContentTitle(title)
            .setContentText(currentArtist)
            .setSubText(currentAlbum)
            .setContentIntent(launchPi)
            .setDeleteIntent(stopPi)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setCategory(NotificationCompat.CATEGORY_TRANSPORT)
            .setOngoing(desiredPlaying)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .addAction(android.R.drawable.ic_media_previous, "Önceki", prevPi)
            .addAction(toggleIcon, toggleLabel, togglePi)
            .addAction(android.R.drawable.ic_media_next, "Sonraki", nextPi)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Kapat", stopPi);

        if (appArtwork != null) {
            builder.setLargeIcon(appArtwork);
        }

        if (mediaSession != null) {
            builder.setStyle(
                new MediaStyle()
                    .setMediaSession(mediaSession.getSessionToken())
                    .setShowActionsInCompactView(0, 1, 2)
                    .setShowCancelButton(true)
                    .setCancelButtonIntent(stopPi)
            );
        }

        Notification notif = builder.build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(QURAN_NOTIFICATION_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(QURAN_NOTIFICATION_ID, notif);
        }
    }

    private void releasePlayer() {
        if (mediaPlayer != null) {
            try {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.stop();
                }
            } catch (Throwable ignored) {
            }
            try {
                mediaPlayer.reset();
            } catch (Throwable ignored) {
            }
            try {
                mediaPlayer.release();
            } catch (Throwable ignored) {
            }
            mediaPlayer = null;
        }
        isPrepared = false;
    }

    private void stopServiceCleanly(boolean emitEnded) {
        playbackToken++;
        sessionActive = false;
        isPlaying = false;
        desiredPlaying = false;
        isBuffering = false;
        pausedByTransientFocus = false;
        if (pendingRetryRunnable != null) {
            mainHandler.removeCallbacks(pendingRetryRunnable);
            pendingRetryRunnable = null;
        }
        mainHandler.removeCallbacks(progressTickRunnable);
        releasePlayer();
        updateLocks(false, false);
        abandonAudioFocus();
        if (emitEnded) {
            MihrabNotificationPlugin.dispatchQuranPlaybackState(
                false, null, false, false, 0.0, 0.0, 1, false, null
            );
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
        stopSelf();
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopServiceCleanly(true);
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        if (activeService == this) {
            activeService = null;
        }
        sessionActive = false;
        mainHandler.removeCallbacksAndMessages(null);
        releasePlayer();
        updateLocks(false, false);
        abandonAudioFocus();
        if (noisyReceiverRegistered && noisyReceiver != null) {
            try {
                unregisterReceiver(noisyReceiver);
            } catch (Throwable ignored) {
            }
            noisyReceiverRegistered = false;
        }
        if (mediaSession != null) {
            try {
                mediaSession.setActive(false);
                mediaSession.release();
            } catch (Throwable ignored) {
            }
            mediaSession = null;
        }
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
