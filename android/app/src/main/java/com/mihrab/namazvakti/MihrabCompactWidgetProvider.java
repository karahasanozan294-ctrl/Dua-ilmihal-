package com.mihrab.namazvakti;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

public class MihrabCompactWidgetProvider extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        PrayerBarHelper.updateAllWidgets(context);
    }

    @Override
    public void onEnabled(Context context) {
        PrayerBarHelper.applyFromStorage(context);
    }
}
