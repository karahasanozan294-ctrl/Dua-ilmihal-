package com.mihrab.namazvakti;

import android.content.Context;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

public class WearPrayerCalculator {

    public static class WatchCity {
        public final String id;
        public final String name;
        public final double lat;
        public final double lon;
        public final String tz;

        public WatchCity(String id, String name, double lat, double lon, String tz) {
            this.id = id;
            this.name = name;
            this.lat = lat;
            this.lon = lon;
            this.tz = tz;
        }
    }

    public static class PrayerEntry {
        public final String key;
        public final String label;
        public final long epochMs;
        public final String formattedTime;

        public PrayerEntry(String key, String label, long epochMs, String formattedTime) {
            this.key = key;
            this.label = label;
            this.epochMs = epochMs;
            this.formattedTime = formattedTime;
        }
    }

    public static class DaySchedule {
        public final PrayerEntry[] prayers;
        public final String sabah;
        public final String teheccud;
        public final double qiblaAngle;
        public final String qiblaDirection;
        public final int distanceKm;

        public DaySchedule(
            PrayerEntry[] prayers,
            String sabah,
            String teheccud,
            double qiblaAngle,
            String qiblaDirection,
            int distanceKm
        ) {
            this.prayers = prayers;
            this.sabah = sabah;
            this.teheccud = teheccud;
            this.qiblaAngle = qiblaAngle;
            this.qiblaDirection = qiblaDirection;
            this.distanceKm = distanceKm;
        }
    }

    private static final String TR_TZ = "Europe/Istanbul";

    public static final WatchCity[] CITIES = new WatchCity[] {
        new WatchCity("tr-istanbul", "İstanbul", 41.0082, 28.9784, TR_TZ),
        new WatchCity("tr-ankara", "Ankara", 39.9334, 32.8597, TR_TZ),
        new WatchCity("tr-izmir", "İzmir", 38.4237, 27.1428, TR_TZ),
        new WatchCity("tr-bursa", "Bursa", 40.1885, 29.0610, TR_TZ),
        new WatchCity("tr-antalya", "Antalya", 36.8969, 30.7133, TR_TZ),
        new WatchCity("tr-konya", "Konya", 37.8746, 32.4932, TR_TZ),
        new WatchCity("tr-adana", "Adana", 37.0000, 35.3213, TR_TZ),
        new WatchCity("tr-gaziantep", "Gaziantep", 37.0662, 37.3833, TR_TZ),
        new WatchCity("tr-sanliurfa", "Şanlıurfa", 37.1674, 38.7955, TR_TZ),
        new WatchCity("tr-kocaeli", "Kocaeli", 40.7654, 29.9408, TR_TZ),
        new WatchCity("tr-mersin", "Mersin", 36.8121, 34.6415, TR_TZ),
        new WatchCity("tr-diyarbakir", "Diyarbakır", 37.9144, 40.2306, TR_TZ),
        new WatchCity("tr-hatay", "Hatay", 36.2023, 36.1613, TR_TZ),
        new WatchCity("tr-manisa", "Manisa", 38.6191, 27.4289, TR_TZ),
        new WatchCity("tr-kayseri", "Kayseri", 38.7312, 35.4787, TR_TZ),
        new WatchCity("tr-samsun", "Samsun", 41.2867, 36.3300, TR_TZ),
        new WatchCity("tr-balikesir", "Balıkesir", 39.6484, 27.8826, TR_TZ),
        new WatchCity("tr-kahramanmaras", "Kahramanmaraş", 37.5858, 36.9371, TR_TZ),
        new WatchCity("tr-van", "Van", 38.5012, 43.3730, TR_TZ),
        new WatchCity("tr-aydin", "Aydın", 37.8560, 27.8416, TR_TZ),
        new WatchCity("tr-tekirdag", "Tekirdağ", 40.9781, 27.5117, TR_TZ),
        new WatchCity("tr-sakarya", "Sakarya", 40.7569, 30.3783, TR_TZ),
        new WatchCity("tr-denizli", "Denizli", 37.7765, 29.0864, TR_TZ),
        new WatchCity("tr-mugla", "Muğla", 37.2153, 28.3636, TR_TZ),
        new WatchCity("tr-eskisehir", "Eskişehir", 39.7767, 30.5206, TR_TZ),
        new WatchCity("tr-mardin", "Mardin", 37.3212, 40.7245, TR_TZ),
        new WatchCity("tr-trabzon", "Trabzon", 41.0027, 39.7168, TR_TZ),
        new WatchCity("tr-malatya", "Malatya", 38.3552, 38.3095, TR_TZ),
        new WatchCity("tr-ordu", "Ordu", 40.9839, 37.8764, TR_TZ),
        new WatchCity("tr-erzurum", "Erzurum", 39.9000, 41.2700, TR_TZ),
        new WatchCity("tr-afyonkarahisar", "Afyonkarahisar", 38.7507, 30.5567, TR_TZ),
        new WatchCity("tr-sivas", "Sivas", 39.7477, 37.0179, TR_TZ),
        new WatchCity("tr-adiyaman", "Adıyaman", 37.7648, 38.2786, TR_TZ),
        new WatchCity("tr-tokat", "Tokat", 40.3167, 36.5500, TR_TZ),
        new WatchCity("tr-elazig", "Elazığ", 38.6810, 39.2264, TR_TZ),
        new WatchCity("tr-zonguldak", "Zonguldak", 41.4564, 31.7987, TR_TZ),
        new WatchCity("tr-batman", "Batman", 37.8812, 41.1351, TR_TZ),
        new WatchCity("tr-kutahya", "Kütahya", 39.4167, 29.9833, TR_TZ),
        new WatchCity("tr-canakkale", "Çanakkale", 40.1553, 26.4142, TR_TZ),
        new WatchCity("tr-osmaniye", "Osmaniye", 37.0742, 36.2478, TR_TZ),
        new WatchCity("tr-corum", "Çorum", 40.5506, 34.9556, TR_TZ),
        new WatchCity("tr-sirnak", "Şırnak", 37.5164, 42.4611, TR_TZ),
        new WatchCity("tr-giresun", "Giresun", 40.9128, 38.3895, TR_TZ),
        new WatchCity("tr-isparta", "Isparta", 37.7648, 30.5566, TR_TZ),
        new WatchCity("tr-agri", "Ağrı", 39.7191, 43.0503, TR_TZ),
        new WatchCity("tr-yozgat", "Yozgat", 39.8181, 34.8147, TR_TZ),
        new WatchCity("tr-edirne", "Edirne", 41.6771, 26.5557, TR_TZ),
        new WatchCity("tr-aksaray", "Aksaray", 38.3687, 34.0370, TR_TZ),
        new WatchCity("tr-duzce", "Düzce", 40.8438, 31.1565, TR_TZ),
        new WatchCity("tr-kastamonu", "Kastamonu", 41.3887, 33.7827, TR_TZ),
        new WatchCity("tr-usak", "Uşak", 38.6823, 29.4082, TR_TZ),
        new WatchCity("tr-kirklareli", "Kırklareli", 41.7333, 27.2167, TR_TZ),
        new WatchCity("tr-nigde", "Niğde", 37.9667, 34.6833, TR_TZ),
        new WatchCity("tr-bitlis", "Bitlis", 38.4006, 42.1095, TR_TZ),
        new WatchCity("tr-rize", "Rize", 41.0201, 40.5234, TR_TZ),
        new WatchCity("tr-amasya", "Amasya", 40.6499, 35.8353, TR_TZ),
        new WatchCity("tr-siirt", "Siirt", 37.9333, 41.9500, TR_TZ),
        new WatchCity("tr-bolu", "Bolu", 40.7350, 31.6061, TR_TZ),
        new WatchCity("tr-nevsehir", "Nevşehir", 38.6244, 34.7239, TR_TZ),
        new WatchCity("tr-mus", "Muş", 38.7432, 41.5064, TR_TZ),
        new WatchCity("tr-yalova", "Yalova", 40.6500, 29.2667, TR_TZ),
        new WatchCity("tr-bingol", "Bingöl", 38.8854, 40.4966, TR_TZ),
        new WatchCity("tr-kirikkale", "Kırıkkale", 39.8468, 33.5153, TR_TZ),
        new WatchCity("tr-hakkari", "Hakkari", 37.5833, 43.7333, TR_TZ),
        new WatchCity("tr-kars", "Kars", 40.6167, 43.1000, TR_TZ),
        new WatchCity("tr-burdur", "Burdur", 37.7203, 30.2908, TR_TZ),
        new WatchCity("tr-karaman", "Karaman", 37.1759, 33.2287, TR_TZ),
        new WatchCity("tr-karabuk", "Karabük", 41.2061, 32.6204, TR_TZ),
        new WatchCity("tr-kirsehir", "Kırşehir", 39.1425, 34.1709, TR_TZ),
        new WatchCity("tr-erzincan", "Erzincan", 39.7500, 39.5000, TR_TZ),
        new WatchCity("tr-bilecik", "Bilecik", 40.1451, 29.9799, TR_TZ),
        new WatchCity("tr-sinop", "Sinop", 42.0231, 35.1531, TR_TZ),
        new WatchCity("tr-igdir", "Iğdır", 39.9167, 44.0333, TR_TZ),
        new WatchCity("tr-bartin", "Bartın", 41.6344, 32.3375, TR_TZ),
        new WatchCity("tr-cankiri", "Çankırı", 40.6013, 33.6134, TR_TZ),
        new WatchCity("tr-artvin", "Artvin", 41.1828, 41.8183, TR_TZ),
        new WatchCity("tr-kilis", "Kilis", 36.7184, 37.1212, TR_TZ),
        new WatchCity("tr-gumushane", "Gümüşhane", 40.4600, 39.4814, TR_TZ),
        new WatchCity("tr-ardahan", "Ardahan", 41.1105, 42.7022, TR_TZ),
        new WatchCity("tr-tunceli", "Tunceli", 39.1079, 39.5401, TR_TZ),
        new WatchCity("tr-bayburt", "Bayburt", 40.2552, 40.2249, TR_TZ),
        new WatchCity("sa-makkah", "Mekke", 21.3891, 39.8579, "Asia/Riyadh"),
        new WatchCity("sa-madinah", "Medine", 24.5247, 39.5692, "Asia/Riyadh"),
        new WatchCity("ps-jerusalem", "Kudüs", 31.7683, 35.2137, "Asia/Jerusalem"),
        new WatchCity("cy-nicosia", "Lefkoşa", 35.1856, 33.3823, "Asia/Nicosia"),
        new WatchCity("az-baku", "Bakü", 40.4093, 49.8671, "Asia/Baku"),
        new WatchCity("de-berlin", "Berlin", 52.5200, 13.4050, "Europe/Berlin"),
        new WatchCity("de-munich", "Münih", 48.1351, 11.5820, "Europe/Berlin"),
        new WatchCity("de-cologne", "Köln", 50.9375, 6.9603, "Europe/Berlin"),
        new WatchCity("gb-london", "Londra", 51.5072, -0.1276, "Europe/London"),
        new WatchCity("fr-paris", "Paris", 48.8566, 2.3522, "Europe/Paris"),
        new WatchCity("nl-amsterdam", "Amsterdam", 52.3676, 4.9041, "Europe/Amsterdam"),
        new WatchCity("at-vienna", "Viyana", 48.2082, 16.3738, "Europe/Vienna")
    };

    public static WatchCity findNearestCity(double lat, double lon) {
        WatchCity best = CITIES[0];
        double bestDist = Double.MAX_VALUE;
        for (WatchCity c : CITIES) {
            double dLat = c.lat - lat;
            double dLon = c.lon - lon;
            double d = dLat * dLat + dLon * dLon;
            if (d < bestDist) {
                bestDist = d;
                best = c;
            }
        }
        return best;
    }

    public static WatchCity findById(String id) {
        if (id == null) return CITIES[0];
        for (WatchCity c : CITIES) {
            if (id.equals(c.id)) return c;
        }
        return CITIES[0];
    }

    public static final String METHOD_DIYANET = "Turkey";
    public static final String METHOD_FAZILET = "Fazilet";
    public static final String MADHAB_SHAFI = "Shafi";
    public static final String MADHAB_HANAFI = "Hanafi";

    public static DaySchedule calculateDay(WatchCity city, long dayTimestampMs) {
        return calculateDay(city, dayTimestampMs, METHOD_DIYANET, MADHAB_SHAFI, null);
    }

    public static DaySchedule calculateDay(
        WatchCity city,
        long dayTimestampMs,
        String methodId,
        String madhabId,
        int[] temkinOffsets
    ) {
        boolean isFazilet = METHOD_FAZILET.equals(methodId);
        boolean isHanafi = MADHAB_HANAFI.equals(madhabId);
        int[] tOff = new int[6];
        if (temkinOffsets != null) {
            for (int i = 0; i < Math.min(6, temkinOffsets.length); i++) {
                tOff[i] = temkinOffsets[i];
            }
        }

        TimeZone tz = TimeZone.getTimeZone(city.tz);
        Calendar cal = Calendar.getInstance(tz);
        cal.setTimeInMillis(dayTimestampMs);
        int year = cal.get(Calendar.YEAR);
        int month = cal.get(Calendar.MONTH) + 1;
        int day = cal.get(Calendar.DAY_OF_MONTH);

        double jd0 = julianDate(year, month, day);
        double noonUtHours = computeTransitUt(jd0 + 0.5, city.lon);

        double fajrAngle = isFazilet ? -19.0 : -18.0;
        double fajrUt = computeSunAngleTimeUt(jd0, noonUtHours, city.lat, city.lon, fajrAngle, false);
        double sunriseUt = computeSunAngleTimeUt(jd0, noonUtHours, city.lat, city.lon, -0.8333, false);
        double dhuhrUt = computeTransitUt(jd0 + noonUtHours / 24.0, city.lon);
        double asrShafiUt = computeAsrUt(jd0, noonUtHours, city.lat, city.lon, 1.0);
        double asrHanafiUt = computeAsrUt(jd0, noonUtHours, city.lat, city.lon, 2.0);
        double maghribUt = computeSunAngleTimeUt(jd0, noonUtHours, city.lat, city.lon, -0.8333, true);
        double ishaUt = computeSunAngleTimeUt(jd0, noonUtHours, city.lat, city.lon, -17.0, true);

        long utcMidnightMs = utcMidnightMillis(year, month, day);
        long fajrMs;
        long sunriseMs;
        long dhuhrMs;
        long asrMs;
        long maghribMs;
        long ishaMs;

        if (isFazilet) {
            // Fazilet Takvimi (Temkinli): İmsak -19° / Yatsı -17° ve geleneksel temkin payları
            fajrMs = floorMinuteMs(utcMidnightMs, fajrUt, -10) + (tOff[0] * 60_000L);
            sunriseMs = floorMinuteMs(utcMidnightMs, sunriseUt, -8) + (tOff[1] * 60_000L);
            dhuhrMs = roundMinuteMs(utcMidnightMs, dhuhrUt, 10) + (tOff[2] * 60_000L);
            long asrSaniMs = roundMinuteMs(utcMidnightMs, asrHanafiUt, 5);
            long asrBaseMs = isHanafi ? asrSaniMs : ceilMinuteMs(utcMidnightMs, asrShafiUt, 10);
            asrMs = asrBaseMs + (tOff[3] * 60_000L);
            maghribMs = roundMinuteMs(utcMidnightMs, maghribUt, 9) + (tOff[4] * 60_000L);
            ishaMs = ceilMinuteMs(utcMidnightMs, ishaUt, 10) + (tOff[5] * 60_000L);
        } else {
            // Diyanet (Türkiye) resmi temkin düzeltmeleri
            fajrMs = roundMinuteMs(utcMidnightMs, fajrUt, 0) + (tOff[0] * 60_000L);
            sunriseMs = roundMinuteMs(utcMidnightMs, sunriseUt, -7) + (tOff[1] * 60_000L);
            dhuhrMs = roundMinuteMs(utcMidnightMs, dhuhrUt, 5) + (tOff[2] * 60_000L);
            double chosenAsrUt = isHanafi ? asrHanafiUt : asrShafiUt;
            asrMs = roundMinuteMs(utcMidnightMs, chosenAsrUt, 4) + (tOff[3] * 60_000L);
            maghribMs = roundMinuteMs(utcMidnightMs, maghribUt, 7) + (tOff[4] * 60_000L);
            ishaMs = roundMinuteMs(utcMidnightMs, ishaUt, 0) + (tOff[5] * 60_000L);
        }

        String asrLabel = isHanafi ? "İkindi (A. Sânî)" : "İkindi";
        PrayerEntry[] entries = new PrayerEntry[] {
            new PrayerEntry("imsak", "İmsak", fajrMs, formatHHMM(fajrMs, tz)),
            new PrayerEntry("gunes", "Güneş", sunriseMs, formatHHMM(sunriseMs, tz)),
            new PrayerEntry("ogle", "Öğle", dhuhrMs, formatHHMM(dhuhrMs, tz)),
            new PrayerEntry("ikindi", asrLabel, asrMs, formatHHMM(asrMs, tz)),
            new PrayerEntry("aksam", "Akşam", maghribMs, formatHHMM(maghribMs, tz)),
            new PrayerEntry("yatsi", "Yatsı", ishaMs, formatHHMM(ishaMs, tz))
        };

        long nightSpan = (fajrMs + 86_400_000L) - maghribMs;
        long teheccudMs = (fajrMs + 86_400_000L) - (nightSpan / 3L);
        long sabahMs = fajrMs + 20L * 60_000L;

        double qiblaAngle = computeQiblaAngle(city.lat, city.lon);
        String qiblaDir = compassDirection(qiblaAngle);
        int distKm = haversineKm(city.lat, city.lon, 21.4225, 39.8262);

        return new DaySchedule(
            entries,
            formatHHMM(sabahMs, tz),
            formatHHMM(teheccudMs, tz),
            qiblaAngle,
            qiblaDir,
            distKm
        );
    }

    public static void syncToPrayerBarHelper(Context context, WatchCity city) {
        syncToPrayerBarHelper(context, city, METHOD_DIYANET, MADHAB_SHAFI, null);
    }

    public static void syncToPrayerBarHelper(
        Context context,
        WatchCity city,
        String methodId,
        String madhabId,
        int[] temkinOffsets
    ) {
        try {
            long now = System.currentTimeMillis();
            DaySchedule today = calculateDay(city, now, methodId, madhabId, temkinOffsets);
            DaySchedule tomorrow = calculateDay(city, now + 86_400_000L, methodId, madhabId, temkinOffsets);

            JSONArray arr = new JSONArray();
            for (PrayerEntry e : today.prayers) {
                JSONObject o = new JSONObject();
                o.put("key", e.key);
                o.put("label", e.label);
                o.put("time", e.formattedTime);
                o.put("epochMs", e.epochMs);
                arr.put(o);
            }
            for (PrayerEntry e : tomorrow.prayers) {
                JSONObject o = new JSONObject();
                o.put("key", e.key);
                o.put("label", e.label);
                o.put("time", e.formattedTime);
                o.put("epochMs", e.epochMs);
                arr.put(o);
            }

            SimpleDateFormat df = new SimpleDateFormat("d MMM", new Locale("tr", "TR"));
            df.setTimeZone(TimeZone.getTimeZone(city.tz));

            JSONObject enabled = new JSONObject();
            enabled.put("imsak", true);
            enabled.put("gunes", false);
            enabled.put("ogle", true);
            enabled.put("ikindi", true);
            enabled.put("aksam", true);
            enabled.put("yatsi", true);

            JSONObject payload = new JSONObject();
            payload.put("persistentEnabled", false);
            payload.put("alertsEnabled", true);
            payload.put("watchAlertsEnabled", true);
            payload.put("soundEnabled", false);
            payload.put("leadMinutes", 0);
            payload.put("locationName", city.name);
            payload.put("dateLabel", df.format(new Date(now)));
            payload.put("hijriLabel", "");
            payload.put("prayers", arr);
            payload.put("enabledPrayers", enabled);

            PrayerBarHelper.saveAndApplySchedule(context, payload);
        } catch (Exception ignored) {
        }
    }

    public static String formatHHMM(long epochMs, TimeZone tz) {
        SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.US);
        sdf.setTimeZone(tz);
        return sdf.format(new Date(epochMs));
    }

    private static long utcMidnightMillis(int year, int month, int day) {
        Calendar c = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        c.clear();
        c.set(year, month - 1, day, 0, 0, 0);
        return c.getTimeInMillis();
    }

    private static long exactRawMs(long utcMidnightMs, double utHours, int offsetMin) {
        if (Double.isNaN(utHours)) utHours = 12.0;
        return utcMidnightMs + Math.round(utHours * 3600.0 * 1000.0) + (offsetMin * 60_000L);
    }

    private static long roundMinuteMs(long utcMidnightMs, double utHours, int offsetMin) {
        return Math.round(exactRawMs(utcMidnightMs, utHours, offsetMin) / 60_000.0) * 60_000L;
    }

    private static long floorMinuteMs(long utcMidnightMs, double utHours, int offsetMin) {
        return (long) Math.floor(exactRawMs(utcMidnightMs, utHours, offsetMin) / 60_000.0) * 60_000L;
    }

    private static long ceilMinuteMs(long utcMidnightMs, double utHours, int offsetMin) {
        return (long) Math.ceil(exactRawMs(utcMidnightMs, utHours, offsetMin) / 60_000.0) * 60_000L;
    }

    private static double julianDate(int y, int m, int d) {
        if (m <= 2) {
            y -= 1;
            m += 12;
        }
        int A = y / 100;
        int B = 2 - A + (A / 4);
        return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
    }

    private static double[] solarCoords(double jd) {
        double D = jd - 2451545.0;
        double g = Math.toRadians(normalizeDeg(357.529 + 0.98560028 * D));
        double q = normalizeDeg(280.459 + 0.98564736 * D);
        double L = Math.toRadians(normalizeDeg(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2.0 * g)));
        double e = Math.toRadians(23.439 - 0.00000036 * D);
        double ra = Math.toDegrees(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15.0;
        ra = normalizeHours(ra);
        double decl = Math.asin(Math.sin(e) * Math.sin(L));
        double eqT = (q / 15.0) - ra;
        if (eqT > 12.0) eqT -= 24.0;
        if (eqT < -12.0) eqT += 24.0;
        return new double[] { decl, eqT };
    }

    private static double computeTransitUt(double jdApprox, double lon) {
        double[] sc = solarCoords(jdApprox);
        return 12.0 - (lon / 15.0) - sc[1];
    }

    private static double computeSunAngleTimeUt(
        double jd0,
        double approxNoonUt,
        double latDeg,
        double lonDeg,
        double altDeg,
        boolean afterNoon
    ) {
        double t = approxNoonUt + (afterNoon ? 4.0 : -4.0);
        for (int iter = 0; iter < 2; iter++) {
            double[] sc = solarCoords(jd0 + t / 24.0);
            double decl = sc[0];
            double eqT = sc[1];
            double latRad = Math.toRadians(latDeg);
            double altRad = Math.toRadians(altDeg);
            double cosH = (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decl))
                / (Math.cos(latRad) * Math.cos(decl));
            if (cosH > 1.0) cosH = 1.0;
            if (cosH < -1.0) cosH = -1.0;
            double H = Math.toDegrees(Math.acos(cosH)) / 15.0;
            double transit = 12.0 - (lonDeg / 15.0) - eqT;
            t = afterNoon ? (transit + H) : (transit - H);
        }
        return t;
    }

    private static double computeAsrUt(
        double jd0,
        double approxNoonUt,
        double latDeg,
        double lonDeg,
        double shadowFactor
    ) {
        double t = approxNoonUt + 3.5;
        for (int iter = 0; iter < 2; iter++) {
            double[] sc = solarCoords(jd0 + t / 24.0);
            double decl = sc[0];
            double eqT = sc[1];
            double latRad = Math.toRadians(latDeg);
            double diff = Math.abs(latRad - decl);
            double altRad = Math.atan(1.0 / (shadowFactor + Math.tan(diff)));
            double cosH = (Math.sin(altRad) - Math.sin(latRad) * Math.sin(decl))
                / (Math.cos(latRad) * Math.cos(decl));
            if (cosH > 1.0) cosH = 1.0;
            if (cosH < -1.0) cosH = -1.0;
            double H = Math.toDegrees(Math.acos(cosH)) / 15.0;
            double transit = 12.0 - (lonDeg / 15.0) - eqT;
            t = transit + H;
        }
        return t;
    }

    private static double normalizeDeg(double a) {
        a = a % 360.0;
        return a < 0 ? a + 360.0 : a;
    }

    private static double normalizeHours(double h) {
        h = h % 24.0;
        return h < 0 ? h + 24.0 : h;
    }

    public static double computeQiblaAngle(double latDeg, double lonDeg) {
        double latK = Math.toRadians(21.4225);
        double lonK = Math.toRadians(39.8262);
        double lat = Math.toRadians(latDeg);
        double lon = Math.toRadians(lonDeg);
        double y = Math.sin(lonK - lon);
        double x = Math.cos(lat) * Math.tan(latK) - Math.sin(lat) * Math.cos(lonK - lon);
        return normalizeDeg(Math.toDegrees(Math.atan2(y, x)));
    }

    public static String compassDirection(double angle) {
        String[] dirs = { "Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı" };
        int idx = (int) (Math.round((normalizeDeg(angle) / 45.0))) % 8;
        return dirs[idx];
    }

    public static int haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2.0) * Math.sin(dLat / 2.0)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(dLon / 2.0) * Math.sin(dLon / 2.0);
        double c = 2.0 * Math.atan2(Math.sqrt(a), Math.sqrt(1.0 - a));
        return (int) Math.round(R * c);
    }
}
