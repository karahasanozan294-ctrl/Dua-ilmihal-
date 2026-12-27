package com.mihrab.namazvakti;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import java.util.Locale;
import java.util.TimeZone;

public class WearWatchActivity extends Activity implements SensorEventListener {

    private static final String PREFS = "mihrab_watch_ui_prefs";
    private static final String KEY_CITY_ID = "city_id";
    private static final String KEY_CUSTOM_NAME = "custom_name";
    private static final String KEY_CUSTOM_LAT = "custom_lat";
    private static final String KEY_CUSTOM_LON = "custom_lon";
    private static final String KEY_CUSTOM_TZ = "custom_tz";
    private static final String KEY_ZIKIR_IDX = "zikir_idx";
    private static final String KEY_ZIKIR_COUNTS = "zikir_counts";
    private static final String KEY_ZIKIR_ROUNDS = "zikir_rounds";
    private static final String KEY_METHOD_ID = "method_id";
    private static final String KEY_MADHAB_ID = "madhab_id";
    private static final String KEY_TEMKIN_OFFSETS = "temkin_offsets";
    private static final int REQ_WATCH_PERMS = 901;

    private static final String[] ZIKIR_TITLES = {
        "Sübhânallah", "Elhamdülillah", "Allâhu Ekber",
        "Lâ ilâhe illallâh", "Estağfirullâh", "Salavat-ı Şerife"
    };
    private static final int[] ZIKIR_TARGETS = { 33, 33, 33, 99, 100, 100 };
    private static final String[] TEMKIN_LABELS = {
        "İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"
    };

    private int activeTab = 0; // 0: Vakit, 1: Liste, 2: Kıble, 3: Zikir, 4: Ayar/Takvim/Şehir
    private WearPrayerCalculator.WatchCity currentCity;
    private String methodId = WearPrayerCalculator.METHOD_DIYANET;
    private String madhabId = WearPrayerCalculator.MADHAB_SHAFI;
    private final int[] temkinOffsets = new int[6];

    private WearPrayerCalculator.DaySchedule todaySchedule;
    private WearPrayerCalculator.DaySchedule tomorrowSchedule;
    private WearPrayerCalculator.DaySchedule yesterdaySchedule;

    private int zikirIdx = 0;
    private final int[] zikirCounts = new int[ZIKIR_TITLES.length];
    private final int[] zikirRounds = new int[ZIKIR_TITLES.length];

    private final Handler handler = new Handler(Looper.getMainLooper());
    private Runnable ticker;

    private FrameLayout contentHost;
    private WatchDialView dialView;
    private WatchCompassView compassView;
    private LinearLayout prayerListContainer;
    private TextView zikirTitleView;
    private TextView zikirCountText;
    private TextView zikirTargetText;
    private TextView compassLabelText;
    private TextView cityStatusText;
    private Button diyanetBtn;
    private Button faziletBtn;
    private Button shafiBtn;
    private Button hanafiBtn;
    private final TextView[] temkinValueViews = new TextView[6];
    private final TextView[] temkinTimeViews = new TextView[6];
    private final Button[] navButtons = new Button[4];

    private SensorManager sensorManager;
    private Sensor rotSensor;
    private Sensor accelSensor;
    private Sensor magSensor;
    private final float[] lastAccel = new float[3];
    private final float[] lastMag = new float[3];
    private boolean hasAccel = false;
    private boolean hasMag = false;
    private Float smoothedHeading = null;
    private long lastAlignedBuzzMs = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        loadState();
        recomputeSchedules();
        WearPrayerCalculator.syncToPrayerBarHelper(this, currentCity, methodId, madhabId, temkinOffsets);
        requestWatchPermissionsIfNeeded();

        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            rotSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            accelSensor = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            magSensor = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        }

        buildUi();
        switchTab(0);
    }

    private void requestWatchPermissionsIfNeeded() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(
                    this,
                    new String[] { Manifest.permission.POST_NOTIFICATIONS },
                    REQ_WATCH_PERMS
                );
            }
        }
    }

    private void loadState() {
        SharedPreferences sp = getSharedPreferences(PREFS, MODE_PRIVATE);
        String customName = sp.getString(KEY_CUSTOM_NAME, null);
        if (customName != null && sp.contains(KEY_CUSTOM_LAT)) {
            currentCity = new WearPrayerCalculator.WatchCity(
                "gps",
                customName,
                Double.longBitsToDouble(sp.getLong(KEY_CUSTOM_LAT, 0L)),
                Double.longBitsToDouble(sp.getLong(KEY_CUSTOM_LON, 0L)),
                sp.getString(KEY_CUSTOM_TZ, TimeZone.getDefault().getID())
            );
        } else {
            currentCity = WearPrayerCalculator.findById(sp.getString(KEY_CITY_ID, "tr-istanbul"));
        }

        methodId = sp.getString(KEY_METHOD_ID, WearPrayerCalculator.METHOD_DIYANET);
        madhabId = sp.getString(KEY_MADHAB_ID, WearPrayerCalculator.MADHAB_SHAFI);
        String[] temkinRaw = sp.getString(KEY_TEMKIN_OFFSETS, "").split(",");
        for (int i = 0; i < 6; i++) {
            try {
                if (i < temkinRaw.length && !temkinRaw[i].isEmpty()) {
                    temkinOffsets[i] = Math.max(-30, Math.min(30, Integer.parseInt(temkinRaw[i])));
                }
            } catch (NumberFormatException ignored) {
            }
        }

        zikirIdx = Math.max(0, Math.min(ZIKIR_TITLES.length - 1, sp.getInt(KEY_ZIKIR_IDX, 0)));
        String[] countsRaw = sp.getString(KEY_ZIKIR_COUNTS, "").split(",");
        String[] roundsRaw = sp.getString(KEY_ZIKIR_ROUNDS, "").split(",");
        for (int i = 0; i < ZIKIR_TITLES.length; i++) {
            try {
                if (i < countsRaw.length && !countsRaw[i].isEmpty()) {
                    zikirCounts[i] = Integer.parseInt(countsRaw[i]);
                }
                if (i < roundsRaw.length && !roundsRaw[i].isEmpty()) {
                    zikirRounds[i] = Integer.parseInt(roundsRaw[i]);
                }
            } catch (NumberFormatException ignored) {
            }
        }
    }

    private void saveCalendarPrefsAndRefresh() {
        StringBuilder tb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            if (i > 0) tb.append(",");
            tb.append(temkinOffsets[i]);
        }
        getSharedPreferences(PREFS, MODE_PRIVATE)
            .edit()
            .putString(KEY_METHOD_ID, methodId)
            .putString(KEY_MADHAB_ID, madhabId)
            .putString(KEY_TEMKIN_OFFSETS, tb.toString())
            .apply();

        recomputeSchedules();
        WearPrayerCalculator.syncToPrayerBarHelper(this, currentCity, methodId, madhabId, temkinOffsets);
        refreshPrayerListUi();
        refreshSettingsUi();
        if (dialView != null) dialView.invalidate();
        if (compassView != null) compassView.invalidate();
    }

    private void saveZikirState() {
        StringBuilder cb = new StringBuilder();
        StringBuilder rb = new StringBuilder();
        for (int i = 0; i < ZIKIR_TITLES.length; i++) {
            if (i > 0) {
                cb.append(",");
                rb.append(",");
            }
            cb.append(zikirCounts[i]);
            rb.append(zikirRounds[i]);
        }
        getSharedPreferences(PREFS, MODE_PRIVATE)
            .edit()
            .putInt(KEY_ZIKIR_IDX, zikirIdx)
            .putString(KEY_ZIKIR_COUNTS, cb.toString())
            .putString(KEY_ZIKIR_ROUNDS, rb.toString())
            .apply();
    }

    private void saveCity(WearPrayerCalculator.WatchCity city) {
        currentCity = city;
        SharedPreferences.Editor ed = getSharedPreferences(PREFS, MODE_PRIVATE).edit();
        if ("gps".equals(city.id)) {
            ed.putString(KEY_CUSTOM_NAME, city.name);
            ed.putLong(KEY_CUSTOM_LAT, Double.doubleToRawLongBits(city.lat));
            ed.putLong(KEY_CUSTOM_LON, Double.doubleToRawLongBits(city.lon));
            ed.putString(KEY_CUSTOM_TZ, city.tz);
        } else {
            ed.remove(KEY_CUSTOM_NAME);
            ed.putString(KEY_CITY_ID, city.id);
        }
        ed.apply();

        recomputeSchedules();
        WearPrayerCalculator.syncToPrayerBarHelper(this, currentCity, methodId, madhabId, temkinOffsets);
        refreshPrayerListUi();
        refreshSettingsUi();
        if (dialView != null) dialView.invalidate();
        if (compassView != null) compassView.invalidate();
    }

    private void recomputeSchedules() {
        long now = System.currentTimeMillis();
        todaySchedule = WearPrayerCalculator.calculateDay(currentCity, now, methodId, madhabId, temkinOffsets);
        tomorrowSchedule = WearPrayerCalculator.calculateDay(currentCity, now + 86_400_000L, methodId, madhabId, temkinOffsets);
        yesterdaySchedule = WearPrayerCalculator.calculateDay(currentCity, now - 86_400_000L, methodId, madhabId, temkinOffsets);
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF040806);

        contentHost = new FrameLayout(this);
        root.addView(contentHost, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // 0: Vakit Kadranı
        dialView = new WatchDialView(this);
        dialView.setOnClickListener(v -> switchTab(4)); // Şehir adına/kadrana dokununca konum seçimine geç

        // 1: 6 Vakit Listesi
        ScrollView listScroll = new ScrollView(this);
        listScroll.setVerticalScrollBarEnabled(false);
        prayerListContainer = new LinearLayout(this);
        prayerListContainer.setOrientation(LinearLayout.VERTICAL);
        prayerListContainer.setPadding(dp(26), dp(26), dp(26), dp(52));
        listScroll.addView(prayerListContainer);

        // 2: Kıble Pusulası
        LinearLayout compassScreen = new LinearLayout(this);
        compassScreen.setOrientation(LinearLayout.VERTICAL);
        compassScreen.setGravity(Gravity.CENTER);
        compassScreen.setPadding(dp(18), dp(20), dp(18), dp(46));
        compassView = new WatchCompassView(this);
        compassScreen.addView(compassView, new LinearLayout.LayoutParams(dp(122), dp(122)));
        compassLabelText = new TextView(this);
        compassLabelText.setGravity(Gravity.CENTER);
        compassLabelText.setTextColor(0xFF34D399);
        compassLabelText.setTextSize(12f);
        compassLabelText.setTypeface(Typeface.DEFAULT_BOLD);
        compassLabelText.setPadding(0, dp(4), 0, 0);
        compassScreen.addView(compassLabelText);

        // 3: Zikirmatik
        View zikirScreen = buildZikirScreen();

        // 4: Konum / Şehir Seçici
        View cityScreen = buildCityScreen();

        contentHost.addView(dialView);
        contentHost.addView(listScroll);
        contentHost.addView(compassScreen);
        contentHost.addView(zikirScreen);
        contentHost.addView(cityScreen);

        // Alt kompakt yuvarlak saat navigasyon çubuğu
        LinearLayout bottomNav = new LinearLayout(this);
        bottomNav.setOrientation(LinearLayout.HORIZONTAL);
        bottomNav.setGravity(Gravity.CENTER);
        bottomNav.setPadding(dp(8), dp(2), dp(8), dp(12));
        String[] tabLabels = { "Vakit", "Liste", "Kıble", "Zikir" };
        for (int i = 0; i < 4; i++) {
            final int idx = i;
            Button b = new Button(this);
            b.setAllCaps(false);
            b.setText(tabLabels[i]);
            b.setTextSize(10f);
            b.setPadding(dp(6), dp(2), dp(6), dp(2));
            b.setMinHeight(dp(28));
            b.setMinimumHeight(dp(28));
            b.setMinWidth(dp(40));
            b.setMinimumWidth(dp(40));
            b.setOnClickListener(v -> switchTab(idx));
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                dp(28)
            );
            lp.setMargins(dp(2), 0, dp(2), 0);
            bottomNav.addView(b, lp);
            navButtons[i] = b;
        }
        FrameLayout.LayoutParams navParams = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL
        );
        root.addView(bottomNav, navParams);

        setContentView(root);
        refreshPrayerListUi();
        refreshZikirUi();
        refreshCompassLabel(null);
    }

    private View buildZikirScreen() {
        LinearLayout wrap = new LinearLayout(this);
        wrap.setOrientation(LinearLayout.VERTICAL);
        wrap.setGravity(Gravity.CENTER);
        wrap.setPadding(dp(22), dp(22), dp(22), dp(48));

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);

        Button prevBtn = makeMiniBtn("‹", v -> {
            zikirIdx = (zikirIdx - 1 + ZIKIR_TITLES.length) % ZIKIR_TITLES.length;
            saveZikirState();
            refreshZikirUi();
        });

        zikirTitleView = new TextView(this);
        zikirTitleView.setGravity(Gravity.CENTER);
        zikirTitleView.setTextColor(0xFFEDF2F0);
        zikirTitleView.setTextSize(12f);
        zikirTitleView.setTypeface(Typeface.DEFAULT_BOLD);
        zikirTitleView.setSingleLine(true);
        zikirTitleView.setEllipsize(TextUtils.TruncateAt.END);

        Button nextBtn = makeMiniBtn("›", v -> {
            zikirIdx = (zikirIdx + 1) % ZIKIR_TITLES.length;
            saveZikirState();
            refreshZikirUi();
        });

        header.addView(prevBtn, new LinearLayout.LayoutParams(dp(28), dp(28)));
        LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
        titleLp.setMargins(dp(4), 0, dp(4), 0);
        header.addView(zikirTitleView, titleLp);
        header.addView(nextBtn, new LinearLayout.LayoutParams(dp(28), dp(28)));
        wrap.addView(header, new LinearLayout.LayoutParams(dp(170), ViewGroup.LayoutParams.WRAP_CONTENT));

        // Büyük yuvarlak Zikir sayacı düğmesi
        LinearLayout tapCircle = new LinearLayout(this);
        tapCircle.setOrientation(LinearLayout.VERTICAL);
        tapCircle.setGravity(Gravity.CENTER);
        GradientDrawable circleBg = new GradientDrawable();
        circleBg.setShape(GradientDrawable.OVAL);
        circleBg.setColor(0xFF0D261D);
        circleBg.setStroke(dp(2), 0xFF34D399);
        tapCircle.setBackground(circleBg);

        zikirCountText = new TextView(this);
        zikirCountText.setTextColor(0xFF34D399);
        zikirCountText.setTextSize(26f);
        zikirCountText.setTypeface(Typeface.MONOSPACE, Typeface.BOLD);
        zikirCountText.setGravity(Gravity.CENTER);

        zikirTargetText = new TextView(this);
        zikirTargetText.setTextColor(0xFFA7BDB4);
        zikirTargetText.setTextSize(10f);
        zikirTargetText.setGravity(Gravity.CENTER);

        tapCircle.addView(zikirCountText);
        tapCircle.addView(zikirTargetText);
        tapCircle.setOnClickListener(v -> incrementZikir());

        LinearLayout.LayoutParams circleLp = new LinearLayout.LayoutParams(dp(96), dp(96));
        circleLp.setMargins(0, dp(6), 0, dp(6));
        wrap.addView(tapCircle, circleLp);

        LinearLayout actions = new LinearLayout(this);
        actions.setOrientation(LinearLayout.HORIZONTAL);
        actions.setGravity(Gravity.CENTER);
        Button minusBtn = makeMiniBtn("-1", v -> {
            if (zikirCounts[zikirIdx] > 0) {
                zikirCounts[zikirIdx]--;
                saveZikirState();
                refreshZikirUi();
            }
        });
        Button resetBtn = makeMiniBtn("Sıfırla", v -> {
            zikirCounts[zikirIdx] = 0;
            saveZikirState();
            refreshZikirUi();
        });
        LinearLayout.LayoutParams aLp1 = new LinearLayout.LayoutParams(dp(44), dp(26));
        aLp1.setMargins(0, 0, dp(6), 0);
        actions.addView(minusBtn, aLp1);
        actions.addView(resetBtn, new LinearLayout.LayoutParams(dp(58), dp(26)));
        wrap.addView(actions);

        return wrap;
    }

    private View buildCityScreen() {
        ScrollView scroll = new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(false);

        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setGravity(Gravity.CENTER_HORIZONTAL);
        col.setPadding(dp(24), dp(26), dp(24), dp(56));

        TextView head = new TextView(this);
        head.setText("Takvim, Temkin & Konum");
        head.setTextColor(0xFFEDF2F0);
        head.setTextSize(12f);
        head.setTypeface(Typeface.DEFAULT_BOLD);
        head.setGravity(Gravity.CENTER);
        col.addView(head);

        cityStatusText = new TextView(this);
        cityStatusText.setTextColor(0xFF34D399);
        cityStatusText.setTextSize(10f);
        cityStatusText.setGravity(Gravity.CENTER);
        cityStatusText.setPadding(0, dp(2), 0, dp(8));
        col.addView(cityStatusText);

        // Takvim Yöntemi: Diyanet vs Fazilet Takvimi (Temkinli)
        TextView methodLbl = new TextView(this);
        methodLbl.setText("Hesaplama Takvimi");
        methodLbl.setTextColor(0xFF9DB0A8);
        methodLbl.setTextSize(10f);
        methodLbl.setPadding(0, dp(2), 0, dp(4));
        col.addView(methodLbl);

        LinearLayout methodRow = new LinearLayout(this);
        methodRow.setOrientation(LinearLayout.HORIZONTAL);
        diyanetBtn = makeToggleBtn("Diyanet", v -> {
            methodId = WearPrayerCalculator.METHOD_DIYANET;
            vibrateMs(14);
            saveCalendarPrefsAndRefresh();
        });
        faziletBtn = makeToggleBtn("Fazilet (Temkin)", v -> {
            methodId = WearPrayerCalculator.METHOD_FAZILET;
            vibrateMs(14);
            saveCalendarPrefsAndRefresh();
        });
        LinearLayout.LayoutParams mLp1 = new LinearLayout.LayoutParams(0, dp(32), 1f);
        mLp1.setMargins(0, 0, dp(4), 0);
        methodRow.addView(diyanetBtn, mLp1);
        methodRow.addView(faziletBtn, new LinearLayout.LayoutParams(0, dp(32), 1f));
        LinearLayout.LayoutParams mRowLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        mRowLp.setMargins(0, 0, 0, dp(8));
        col.addView(methodRow, mRowLp);

        // İkindi Mezhebi: Standart vs Hanefi (Asr-ı Sânî)
        TextView madhabLbl = new TextView(this);
        madhabLbl.setText("İkindi Mezhebi");
        madhabLbl.setTextColor(0xFF9DB0A8);
        madhabLbl.setTextSize(10f);
        madhabLbl.setPadding(0, 0, 0, dp(4));
        col.addView(madhabLbl);

        LinearLayout madhabRow = new LinearLayout(this);
        madhabRow.setOrientation(LinearLayout.HORIZONTAL);
        shafiBtn = makeToggleBtn("Standart", v -> {
            madhabId = WearPrayerCalculator.MADHAB_SHAFI;
            vibrateMs(14);
            saveCalendarPrefsAndRefresh();
        });
        hanafiBtn = makeToggleBtn("Hanefi İkindi", v -> {
            madhabId = WearPrayerCalculator.MADHAB_HANAFI;
            vibrateMs(14);
            saveCalendarPrefsAndRefresh();
        });
        LinearLayout.LayoutParams hLp1 = new LinearLayout.LayoutParams(0, dp(30), 1f);
        hLp1.setMargins(0, 0, dp(4), 0);
        madhabRow.addView(shafiBtn, hLp1);
        madhabRow.addView(hanafiBtn, new LinearLayout.LayoutParams(0, dp(30), 1f));
        LinearLayout.LayoutParams hRowLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        hRowLp.setMargins(0, 0, 0, dp(10));
        col.addView(madhabRow, hRowLp);

        // Özel Temkin Ayarı (± Dakika)
        TextView temkinLbl = new TextView(this);
        temkinLbl.setText("Temkin Ayarı (± Dakika)");
        temkinLbl.setTextColor(0xFF9DB0A8);
        temkinLbl.setTextSize(10f);
        temkinLbl.setPadding(0, 0, 0, dp(4));
        col.addView(temkinLbl);

        for (int i = 0; i < 6; i++) {
            final int idx = i;
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(dp(8), dp(4), dp(6), dp(4));
            GradientDrawable rBg = new GradientDrawable();
            rBg.setCornerRadius(dp(10));
            rBg.setColor(0xFF0A120F);
            rBg.setStroke(dp(1), 0xFF1A2A24);
            row.setBackground(rBg);

            LinearLayout leftCol = new LinearLayout(this);
            leftCol.setOrientation(LinearLayout.VERTICAL);
            TextView pName = new TextView(this);
            pName.setText(TEMKIN_LABELS[i]);
            pName.setTextColor(0xFFEDF2F0);
            pName.setTextSize(11f);
            pName.setTypeface(Typeface.DEFAULT_BOLD);
            TextView pTime = new TextView(this);
            pTime.setTextColor(0xFF8EA39B);
            pTime.setTextSize(9.5f);
            pTime.setTypeface(Typeface.MONOSPACE);
            temkinTimeViews[i] = pTime;
            leftCol.addView(pName);
            leftCol.addView(pTime);
            row.addView(leftCol, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));

            Button minusBtn = makeMiniBtn("−", v -> {
                temkinOffsets[idx] = Math.max(-30, temkinOffsets[idx] - 1);
                vibrateMs(12);
                saveCalendarPrefsAndRefresh();
            });
            TextView valView = new TextView(this);
            valView.setGravity(Gravity.CENTER);
            valView.setTextSize(10.5f);
            valView.setTypeface(Typeface.MONOSPACE, Typeface.BOLD);
            temkinValueViews[i] = valView;
            Button plusBtn = makeMiniBtn("+", v -> {
                temkinOffsets[idx] = Math.min(30, temkinOffsets[idx] + 1);
                vibrateMs(12);
                saveCalendarPrefsAndRefresh();
            });

            row.addView(minusBtn, new LinearLayout.LayoutParams(dp(26), dp(26)));
            row.addView(valView, new LinearLayout.LayoutParams(dp(38), ViewGroup.LayoutParams.WRAP_CONTENT));
            row.addView(plusBtn, new LinearLayout.LayoutParams(dp(26), dp(26)));

            LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
            );
            rLp.setMargins(0, 0, 0, dp(4));
            col.addView(row, rLp);
        }

        Button resetTemkinBtn = makeMiniBtn("Temkini Sıfırla (0 dk)", v -> {
            for (int i = 0; i < 6; i++) temkinOffsets[i] = 0;
            vibrateMs(18);
            saveCalendarPrefsAndRefresh();
        });
        LinearLayout.LayoutParams rstLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(28)
        );
        rstLp.setMargins(0, dp(2), 0, dp(10));
        col.addView(resetTemkinBtn, rstLp);

        // Şehir / Konum Seçimi
        TextView locLbl = new TextView(this);
        locLbl.setText("Şehir / Konum");
        locLbl.setTextColor(0xFF9DB0A8);
        locLbl.setTextSize(10f);
        locLbl.setPadding(0, 0, 0, dp(4));
        col.addView(locLbl);

        Button gpsBtn = new Button(this);
        gpsBtn.setAllCaps(false);
        gpsBtn.setText("GPS ile Konum Bul");
        gpsBtn.setTextSize(11f);
        gpsBtn.setTextColor(0xFF04140E);
        GradientDrawable gpsBg = new GradientDrawable();
        gpsBg.setCornerRadius(dp(14));
        gpsBg.setColor(0xFF10B981);
        gpsBtn.setBackground(gpsBg);
        gpsBtn.setOnClickListener(v -> detectWatchGps());
        LinearLayout.LayoutParams gLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(34)
        );
        gLp.setMargins(0, 0, 0, dp(8));
        col.addView(gpsBtn, gLp);

        for (final WearPrayerCalculator.WatchCity c : WearPrayerCalculator.CITIES) {
            Button cb = new Button(this);
            cb.setAllCaps(false);
            cb.setText(c.name);
            cb.setTextSize(12f);
            cb.setTextColor(0xFFEDF2F0);
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(12));
            bg.setColor(0xFF0E1714);
            bg.setStroke(dp(1), 0xFF1E322B);
            cb.setBackground(bg);
            cb.setOnClickListener(v -> {
                saveCity(c);
                vibrateMs(18);
                switchTab(0);
            });
            LinearLayout.LayoutParams cLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, dp(34)
            );
            cLp.setMargins(0, 0, 0, dp(5));
            col.addView(cb, cLp);
        }

        scroll.addView(col);
        refreshSettingsUi();
        return scroll;
    }

    private Button makeToggleBtn(String text, View.OnClickListener listener) {
        Button b = new Button(this);
        b.setAllCaps(false);
        b.setText(text);
        b.setTextSize(10.5f);
        b.setPadding(dp(4), 0, dp(4), 0);
        b.setMinHeight(dp(28));
        b.setMinimumHeight(dp(28));
        b.setSingleLine(true);
        b.setEllipsize(TextUtils.TruncateAt.END);
        b.setOnClickListener(listener);
        return b;
    }

    private void styleToggleBtn(Button b, boolean active) {
        if (b == null) return;
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(10));
        if (active) {
            bg.setColor(0xFF10B981);
            b.setTextColor(0xFF04140E);
            b.setTypeface(Typeface.DEFAULT_BOLD);
        } else {
            bg.setColor(0xFF0E1714);
            bg.setStroke(dp(1), 0xFF1E322B);
            b.setTextColor(0xFFA7BDB4);
            b.setTypeface(Typeface.DEFAULT);
        }
        b.setBackground(bg);
    }

    private void refreshSettingsUi() {
        if (cityStatusText != null) {
            String mLabel = WearPrayerCalculator.METHOD_FAZILET.equals(methodId) ? "Fazilet" : "Diyanet";
            cityStatusText.setText(currentCity.name + " · " + mLabel);
        }
        boolean isFazilet = WearPrayerCalculator.METHOD_FAZILET.equals(methodId);
        boolean isHanafi = WearPrayerCalculator.MADHAB_HANAFI.equals(madhabId);
        styleToggleBtn(diyanetBtn, !isFazilet);
        styleToggleBtn(faziletBtn, isFazilet);
        styleToggleBtn(shafiBtn, !isHanafi);
        styleToggleBtn(hanafiBtn, isHanafi);

        for (int i = 0; i < 6; i++) {
            if (temkinValueViews[i] != null) {
                int v = temkinOffsets[i];
                temkinValueViews[i].setText(v > 0 ? ("+" + v + "d") : (v + "d"));
                temkinValueViews[i].setTextColor(v != 0 ? 0xFF34D399 : 0xFF9DB0A8);
            }
            if (temkinTimeViews[i] != null && todaySchedule != null && i < todaySchedule.prayers.length) {
                temkinTimeViews[i].setText(todaySchedule.prayers[i].formattedTime);
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_WATCH_PERMS) {
            boolean locGranted = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION)
                == PackageManager.PERMISSION_GRANTED
                || ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION)
                == PackageManager.PERMISSION_GRANTED;
            if (locGranted && activeTab == 4) {
                detectWatchGps();
            }
            WearPrayerCalculator.syncToPrayerBarHelper(this, currentCity, methodId, madhabId, temkinOffsets);
        }
    }

    private void detectWatchGps() {
        boolean fine = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION)
            == PackageManager.PERMISSION_GRANTED;
        boolean coarse = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION)
            == PackageManager.PERMISSION_GRANTED;

        if (!fine && !coarse) {
            ActivityCompat.requestPermissions(
                this,
                new String[] { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION },
                REQ_WATCH_PERMS
            );
            cityStatusText.setText("GPS izni verip tekrar dokunun");
            return;
        }

        try {
            LocationManager lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            if (lm == null) {
                cityStatusText.setText("GPS servisi bulunamadı");
                return;
            }
            Location loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER);
            if (loc == null) loc = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
            if (loc == null) loc = lm.getLastKnownLocation(LocationManager.PASSIVE_PROVIDER);

            if (loc != null) {
                WearPrayerCalculator.WatchCity nearest = WearPrayerCalculator.findNearestCity(
                    loc.getLatitude(), loc.getLongitude()
                );
                WearPrayerCalculator.WatchCity gpsCity = new WearPrayerCalculator.WatchCity(
                    "gps",
                    nearest.name,
                    loc.getLatitude(),
                    loc.getLongitude(),
                    TimeZone.getDefault().getID()
                );
                saveCity(gpsCity);
                cityStatusText.setText("GPS: " + nearest.name);
                vibrateMs(25);
                switchTab(0);
            } else {
                cityStatusText.setText("GPS sinyali bekleniyor, listeden seçebilirsiniz");
            }
        } catch (SecurityException e) {
            cityStatusText.setText("Konum izni gerekli");
        }
    }

    private void incrementZikir() {
        int target = ZIKIR_TARGETS[zikirIdx];
        int next = zikirCounts[zikirIdx] + 1;
        if (next >= target) {
            zikirRounds[zikirIdx]++;
            zikirCounts[zikirIdx] = 0;
            if (zikirIdx < 3) {
                zikirIdx = (zikirIdx + 1) % 3;
            }
            vibrateMs(55);
        } else {
            zikirCounts[zikirIdx] = next;
            vibrateMs(14);
        }
        saveZikirState();
        refreshZikirUi();
    }

    private void refreshZikirUi() {
        if (zikirTitleView == null) return;
        zikirTitleView.setText(ZIKIR_TITLES[zikirIdx]);
        zikirCountText.setText(String.valueOf(zikirCounts[zikirIdx]));
        zikirTargetText.setText("/ " + ZIKIR_TARGETS[zikirIdx] + " · Tur " + zikirRounds[zikirIdx]);
    }

    private void refreshPrayerListUi() {
        if (prayerListContainer == null || todaySchedule == null) return;
        prayerListContainer.removeAllViews();

        TextView title = new TextView(this);
        String calName = WearPrayerCalculator.METHOD_FAZILET.equals(methodId) ? "Fazilet" : "Diyanet";
        title.setText(currentCity.name + " · " + calName + " ⚙");
        title.setTextColor(0xFF9DB0A8);
        title.setTextSize(11f);
        title.setGravity(Gravity.CENTER);
        title.setPadding(0, 0, 0, dp(6));
        title.setOnClickListener(v -> switchTab(4));
        prayerListContainer.addView(title);

        NextInfo info = computeNextInfo();
        for (WearPrayerCalculator.PrayerEntry p : todaySchedule.prayers) {
            boolean isNext = p.key.equals(info.next.key) && info.next.epochMs == p.epochMs;
            boolean isCur = info.current != null && p.key.equals(info.current.key);

            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(dp(12), dp(7), dp(12), dp(7));
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(12));
            if (isNext) {
                bg.setColor(0xFF0E2B20);
                bg.setStroke(dp(1), 0xFF34D399);
            } else if (isCur) {
                bg.setColor(0xFF1D1B10);
                bg.setStroke(dp(1), 0xFFFBBF24);
            } else {
                bg.setColor(0xFF0A120F);
                bg.setStroke(dp(1), 0xFF16241F);
            }
            row.setBackground(bg);

            TextView lbl = new TextView(this);
            lbl.setText(p.label);
            lbl.setTextSize(12f);
            lbl.setTextColor(isNext ? 0xFFFFFFFF : (isCur ? 0xFFFDE68A : 0xFFB7C7C0));
            if (isNext) lbl.setTypeface(Typeface.DEFAULT_BOLD);

            TextView tm = new TextView(this);
            tm.setText(p.formattedTime);
            tm.setTextSize(12f);
            tm.setTypeface(Typeface.MONOSPACE, isNext ? Typeface.BOLD : Typeface.NORMAL);
            tm.setTextColor(isNext ? 0xFF34D399 : 0xFFEDF2F0);

            row.addView(lbl, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f));
            row.addView(tm);

            LinearLayout.LayoutParams rLp = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
            );
            rLp.setMargins(0, 0, 0, dp(4));
            prayerListContainer.addView(row, rLp);
        }

        TextView extra = new TextView(this);
        extra.setText("Sabah " + todaySchedule.sabah + " · Teheccüd " + todaySchedule.teheccud);
        extra.setTextColor(0xFF7D9189);
        extra.setTextSize(10f);
        extra.setGravity(Gravity.CENTER);
        extra.setPadding(0, dp(4), 0, dp(6));
        prayerListContainer.addView(extra);

        Button cfgBtn = makeToggleBtn("Takvim, Temkin & Konum", v -> switchTab(4));
        styleToggleBtn(cfgBtn, false);
        LinearLayout.LayoutParams cfgLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, dp(30)
        );
        cfgLp.setMargins(0, dp(2), 0, dp(6));
        prayerListContainer.addView(cfgBtn, cfgLp);
    }

    private void switchTab(int tab) {
        activeTab = tab;
        for (int i = 0; i < contentHost.getChildCount(); i++) {
            contentHost.getChildAt(i).setVisibility(i == tab ? View.VISIBLE : View.GONE);
        }
        for (int i = 0; i < 4; i++) {
            Button b = navButtons[i];
            if (b == null) continue;
            boolean active = (i == tab);
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dp(14));
            bg.setColor(active ? 0xFF10B981 : 0xFF101C18);
            b.setBackground(bg);
            b.setTextColor(active ? 0xFF04120C : 0xFF8EA39B);
        }
        if (tab == 1) refreshPrayerListUi();
        if (tab == 2) registerCompassSensors();
        else unregisterCompassSensors();
    }

    private Button makeMiniBtn(String text, View.OnClickListener listener) {
        Button b = new Button(this);
        b.setAllCaps(false);
        b.setText(text);
        b.setTextSize(11f);
        b.setTextColor(0xFFCBD5E1);
        b.setPadding(0, 0, 0, 0);
        b.setMinHeight(dp(26));
        b.setMinimumHeight(dp(26));
        b.setMinWidth(dp(28));
        b.setMinimumWidth(dp(28));
        GradientDrawable bg = new GradientDrawable();
        bg.setCornerRadius(dp(12));
        bg.setColor(0xFF111D18);
        bg.setStroke(dp(1), 0xFF21332C);
        b.setBackground(bg);
        b.setOnClickListener(listener);
        return b;
    }

    private void registerCompassSensors() {
        if (sensorManager == null) return;
        if (rotSensor != null) {
            sensorManager.registerListener(this, rotSensor, SensorManager.SENSOR_DELAY_UI);
        } else {
            if (accelSensor != null) {
                sensorManager.registerListener(this, accelSensor, SensorManager.SENSOR_DELAY_UI);
            }
            if (magSensor != null) {
                sensorManager.registerListener(this, magSensor, SensorManager.SENSOR_DELAY_UI);
            }
        }
    }

    private void unregisterCompassSensors() {
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (activeTab != 2) return;
        float rawDeg = Float.NaN;

        if (event.sensor.getType() == Sensor.TYPE_ROTATION_VECTOR) {
            float[] rotMat = new float[9];
            float[] orient = new float[3];
            SensorManager.getRotationMatrixFromVector(rotMat, event.values);
            SensorManager.getOrientation(rotMat, orient);
            rawDeg = (float) ((Math.toDegrees(orient[0]) + 360.0) % 360.0);
        } else if (event.sensor.getType() == Sensor.TYPE_ACCELEROMETER) {
            System.arraycopy(event.values, 0, lastAccel, 0, 3);
            hasAccel = true;
        } else if (event.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) {
            System.arraycopy(event.values, 0, lastMag, 0, 3);
            hasMag = true;
        }

        if (Float.isNaN(rawDeg) && hasAccel && hasMag) {
            float[] R = new float[9];
            float[] I = new float[9];
            if (SensorManager.getRotationMatrix(R, I, lastAccel, lastMag)) {
                float[] orient = new float[3];
                SensorManager.getOrientation(R, orient);
                rawDeg = (float) ((Math.toDegrees(orient[0]) + 360.0) % 360.0);
            }
        }

        if (!Float.isNaN(rawDeg)) {
            if (smoothedHeading == null) {
                smoothedHeading = rawDeg;
            } else {
                float diff = rawDeg - smoothedHeading;
                if (diff > 180f) diff -= 360f;
                if (diff < -180f) diff += 360f;
                smoothedHeading = (smoothedHeading + diff * 0.22f + 360f) % 360f;
            }
            refreshCompassLabel(smoothedHeading);
            if (compassView != null) compassView.invalidate();
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
    }

    private void refreshCompassLabel(Float headingDeg) {
        if (compassLabelText == null || todaySchedule == null) return;
        double qibla = todaySchedule.qiblaAngle;
        String base = String.format(Locale.US, "%.1f° %s", qibla, todaySchedule.qiblaDirection);
        if (headingDeg != null) {
            double diff = ((qibla - headingDeg + 540.0) % 360.0) - 180.0;
            if (Math.abs(diff) <= 6.0) {
                compassLabelText.setTextColor(0xFF34D399);
                compassLabelText.setText(base + " · Kıble Hizalı");
                long now = System.currentTimeMillis();
                if (now - lastAlignedBuzzMs > 3000L) {
                    lastAlignedBuzzMs = now;
                    vibrateMs(22);
                }
                return;
            }
        }
        compassLabelText.setTextColor(0xFFFBBF24);
        compassLabelText.setText(base);
    }

    private static class NextInfo {
        WearPrayerCalculator.PrayerEntry current;
        WearPrayerCalculator.PrayerEntry next;
        long remainingMs;
        float progress;
    }

    private NextInfo computeNextInfo() {
        long now = System.currentTimeMillis();
        WearPrayerCalculator.PrayerEntry[] list = todaySchedule.prayers;
        int nextIdx = -1;
        for (int i = 0; i < list.length; i++) {
            if (list[i].epochMs > now) {
                nextIdx = i;
                break;
            }
        }

        NextInfo info = new NextInfo();
        if (nextIdx == -1) {
            recomputeSchedulesIfDayRolled(now);
            list = todaySchedule.prayers;
            info.current = list[list.length - 1];
            info.next = tomorrowSchedule.prayers[0];
        } else if (nextIdx == 0) {
            info.current = yesterdaySchedule.prayers[yesterdaySchedule.prayers.length - 1];
            info.next = list[0];
        } else {
            info.current = list[nextIdx - 1];
            info.next = list[nextIdx];
        }

        long start = info.current.epochMs;
        long end = info.next.epochMs;
        long span = Math.max(1L, end - start);
        info.remainingMs = Math.max(0L, end - now);
        info.progress = Math.max(0f, Math.min(1f, (float) (now - start) / (float) span));
        return info;
    }

    private void recomputeSchedulesIfDayRolled(long now) {
        if (now > tomorrowSchedule.prayers[0].epochMs) {
            recomputeSchedules();
        }
    }

    private void vibrateMs(long ms) {
        try {
            Vibrator vib = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vib == null || !vib.hasVibrator()) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vib.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
            } else {
                vib.vibrate(ms);
            }
        } catch (Throwable ignored) {
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        recomputeSchedules();
        if (activeTab == 2) registerCompassSensors();
        ticker = new Runnable() {
            @Override
            public void run() {
                if (dialView != null && activeTab == 0) {
                    dialView.invalidate();
                }
                handler.postDelayed(this, 1000L);
            }
        };
        handler.post(ticker);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (ticker != null) handler.removeCallbacks(ticker);
        unregisterCompassSensors();
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private class WatchDialView extends View {
        private final Paint trackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint arcPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint cityPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint subPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint titlePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint timerPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final RectF oval = new RectF();

        public WatchDialView(Context c) {
            super(c);
            trackPaint.setStyle(Paint.Style.STROKE);
            trackPaint.setColor(0xFF13221C);
            trackPaint.setStrokeWidth(dp(5));

            arcPaint.setStyle(Paint.Style.STROKE);
            arcPaint.setColor(0xFF10B981);
            arcPaint.setStrokeWidth(dp(5));
            arcPaint.setStrokeCap(Paint.Cap.ROUND);

            cityPaint.setTextAlign(Paint.Align.CENTER);
            cityPaint.setColor(0xFF9DB0A8);
            cityPaint.setTextSize(dp(11));

            subPaint.setTextAlign(Paint.Align.CENTER);
            subPaint.setColor(0xFF8EA39B);
            subPaint.setTextSize(dp(10));

            titlePaint.setTextAlign(Paint.Align.CENTER);
            titlePaint.setColor(0xFFFFFFFF);
            titlePaint.setTextSize(dp(19));
            titlePaint.setTypeface(Typeface.DEFAULT_BOLD);

            timerPaint.setTextAlign(Paint.Align.CENTER);
            timerPaint.setColor(0xFF34D399);
            timerPaint.setTextSize(dp(25));
            timerPaint.setTypeface(Typeface.create(Typeface.MONOSPACE, Typeface.BOLD));
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            int w = getWidth();
            int h = getHeight();
            int size = Math.min(w, h);
            int pad = dp(8);
            float cx = w / 2f;
            float cy = h / 2f;
            float r = (size / 2f) - pad;
            oval.set(cx - r, cy - r, cx + r, cy + r);

            NextInfo info = computeNextInfo();
            canvas.drawArc(oval, 0, 360, false, trackPaint);
            canvas.drawArc(oval, -90, 360f * info.progress, false, arcPaint);

            String clock = WearPrayerCalculator.formatHHMM(
                System.currentTimeMillis(),
                TimeZone.getTimeZone(currentCity.tz)
            );
            String mTag = WearPrayerCalculator.METHOD_FAZILET.equals(methodId) ? "Fazilet · " : "";
            canvas.drawText(currentCity.name + " · " + mTag + clock + " ⚙", cx, cy - r * 0.44f, cityPaint);

            subPaint.setColor(0xFF34D399);
            canvas.drawText("Sıradaki · " + info.next.formattedTime, cx, cy - r * 0.20f, subPaint);

            canvas.drawText(info.next.label, cx, cy + dp(4), titlePaint);

            long secTotal = info.remainingMs / 1000L;
            long hh = secTotal / 3600L;
            long mm = (secTotal % 3600L) / 60L;
            long ss = secTotal % 60L;
            String countdown = String.format(Locale.US, "%02d:%02d:%02d", hh, mm, ss);
            canvas.drawText(countdown, cx, cy + dp(32), timerPaint);

            subPaint.setColor(0xFF8EA39B);
            canvas.drawText(
                "Şu an: " + info.current.label + " (" + info.current.formattedTime + ")",
                cx,
                cy + r * 0.46f,
                subPaint
            );
        }
    }

    private class WatchCompassView extends View {
        private final Paint ringPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint arrowPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint tailPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint dotPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path needlePath = new Path();

        public WatchCompassView(Context c) {
            super(c);
            ringPaint.setStyle(Paint.Style.STROKE);
            ringPaint.setStrokeWidth(dp(2));

            arrowPaint.setStyle(Paint.Style.FILL);
            tailPaint.setStyle(Paint.Style.FILL);
            tailPaint.setColor(0xFF273D35);
            dotPaint.setStyle(Paint.Style.FILL);
            dotPaint.setColor(0xFFEDF2F0);
        }

        @Override
        protected void onDraw(Canvas canvas) {
            super.onDraw(canvas);
            float cx = getWidth() / 2f;
            float cy = getHeight() / 2f;
            float r = Math.min(cx, cy) - dp(4);

            double qibla = todaySchedule != null ? todaySchedule.qiblaAngle : 151.0;
            double delta = smoothedHeading != null
                ? (((qibla - smoothedHeading + 540.0) % 360.0) - 180.0)
                : qibla;
            boolean aligned = smoothedHeading != null && Math.abs(delta) <= 6.0;

            ringPaint.setColor(aligned ? 0xFF34D399 : 0xFF1E332B);
            canvas.drawCircle(cx, cy, r, ringPaint);

            canvas.save();
            canvas.rotate((float) delta, cx, cy);

            arrowPaint.setColor(aligned ? 0xFF34D399 : 0xFFFBBF24);
            needlePath.reset();
            needlePath.moveTo(cx, cy - r + dp(10));
            needlePath.lineTo(cx - dp(8), cy);
            needlePath.lineTo(cx + dp(8), cy);
            needlePath.close();
            canvas.drawPath(needlePath, arrowPaint);

            needlePath.reset();
            needlePath.moveTo(cx, cy + r - dp(14));
            needlePath.lineTo(cx - dp(6), cy);
            needlePath.lineTo(cx + dp(6), cy);
            needlePath.close();
            canvas.drawPath(needlePath, tailPaint);

            canvas.drawCircle(cx, cy, dp(4), dotPaint);
            canvas.restore();
        }
    }
}
