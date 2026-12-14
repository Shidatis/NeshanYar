package com.tabloyar.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.webkit.CookieManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.ServiceCompat;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Sticky foreground service: keeps the process alive and polls unread notifications
 * with WebView session cookies while the UI is not visible (home screen / swiped away).
 */
public class NotificationKeepAliveService extends Service {
    public static final String ACTION_SYNC_SEEN = "com.tabloyar.app.SYNC_SEEN";
    public static final String EXTRA_SEEN_JSON = "seen_json";

    private static final String API_BASE = "https://back.tabloyar.com";
    private static final String COOKIE_URL = "https://back.tabloyar.com";
    private static final String NOTIFICATIONS_PATH = "/notifications?read=all";

    private static final String KEEP_CHANNEL_ID = "tabloyar_keepalive";
    private static final String ALERT_CHANNEL_ID = "tabloyar_alerts";
    private static final int KEEP_NOTIFICATION_ID = 1001;

    private static final String PREFS = "tabloyar_native_notif";
    private static final String KEY_SEEN = "seen_ids";
    private static final String KEY_PRIMED = "primed";

    private static final long POLL_MS = 15_000L;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final Runnable pollRunnable =
        new Runnable() {
            @Override
            public void run() {
                executor.execute(() -> {
                    try {
                        pollOnce();
                    } catch (Exception ignored) {
                        // Keep looping; transient network/auth errors are expected.
                    } finally {
                        handler.postDelayed(NotificationKeepAliveService.this.pollRunnable, POLL_MS);
                    }
                });
            }
        };

    public static void start(Context context) {
        Intent intent = new Intent(context, NotificationKeepAliveService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent);
        } else {
            context.startService(intent);
        }
    }

    public static void syncSeenIds(Context context, String seenJson) {
        Intent intent = new Intent(context, NotificationKeepAliveService.class);
        intent.setAction(ACTION_SYNC_SEEN);
        intent.putExtra(EXTRA_SEEN_JSON, seenJson);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent);
        } else {
            context.startService(intent);
        }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        ensureChannels();
        Notification keepAlive = buildKeepAliveNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ServiceCompat.startForeground(
                this,
                KEEP_NOTIFICATION_ID,
                keepAlive,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC
            );
        } else {
            startForeground(KEEP_NOTIFICATION_ID, keepAlive);
        }
        handler.post(pollRunnable);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_SYNC_SEEN.equals(intent.getAction())) {
            String seenJson = intent.getStringExtra(EXTRA_SEEN_JSON);
            mergeSeenFromJson(seenJson);
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(pollRunnable);
        executor.shutdownNow();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void ensureChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;

        NotificationChannel keep =
            new NotificationChannel(
                KEEP_CHANNEL_ID,
                "اجرای پس‌زمینه",
                NotificationManager.IMPORTANCE_LOW
            );
        keep.setDescription("برای دریافت اعلان‌ها وقتی اپ در صفحه اصلی است");
        keep.setShowBadge(false);
        nm.createNotificationChannel(keep);

        NotificationChannel alerts =
            new NotificationChannel(
                ALERT_CHANNEL_ID,
                "اعلان‌های تابلویار",
                NotificationManager.IMPORTANCE_HIGH
            );
        alerts.enableVibration(true);
        nm.createNotificationChannel(alerts);
    }

    private Notification buildKeepAliveNotification() {
        Intent launch = new Intent(this, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi =
            PendingIntent.getActivity(
                this,
                0,
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

        return new NotificationCompat.Builder(this, KEEP_CHANNEL_ID)
            .setContentTitle("تابلویار")
            .setContentText("دریافت اعلان‌ها در پس‌زمینه فعال است")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pi)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build();
    }

    private SharedPreferences prefs() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private Set<String> readSeen() {
        Set<String> stored = prefs().getStringSet(KEY_SEEN, null);
        return stored == null ? new HashSet<>() : new HashSet<>(stored);
    }

    private void writeSeen(Set<String> seen) {
        prefs().edit().putStringSet(KEY_SEEN, new HashSet<>(seen)).apply();
    }

    private void mergeSeenFromJson(String seenJson) {
        if (seenJson == null || seenJson.isEmpty() || "null".equals(seenJson)) return;
        try {
            String raw = seenJson;
            if (raw.length() >= 2 && raw.charAt(0) == '"' && raw.charAt(raw.length() - 1) == '"') {
                raw = raw.substring(1, raw.length() - 1).replace("\\\"", "\"");
            }
            JSONArray arr = new JSONArray(raw);
            Set<String> seen = readSeen();
            for (int i = 0; i < arr.length(); i++) {
                seen.add(String.valueOf(arr.get(i)));
            }
            writeSeen(seen);
            prefs().edit().putBoolean(KEY_PRIMED, true).apply();
        } catch (Exception ignored) {
            // Malformed payload from WebView — skip.
        }
    }

    private void pollOnce() throws Exception {
        if (AppPresence.isVisible()) {
            return;
        }

        CookieManager cookies = CookieManager.getInstance();
        String cookie = cookies.getCookie(COOKIE_URL);
        if (cookie == null || cookie.isEmpty()) {
            cookie = cookies.getCookie("https://tabloyar.com");
        }
        if (cookie == null || cookie.isEmpty()) {
            return;
        }

        URL url = new URL(API_BASE + NOTIFICATIONS_PATH);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setConnectTimeout(12_000);
        conn.setReadTimeout(12_000);
        conn.setRequestMethod("GET");
        conn.setRequestProperty("Accept", "application/json");
        conn.setRequestProperty("Cookie", cookie);

        int code = conn.getResponseCode();
        if (code != 200) {
            conn.disconnect();
            return;
        }

        StringBuilder body = new StringBuilder();
        try (BufferedReader reader =
            new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                body.append(line);
            }
        }
        conn.disconnect();

        JSONObject root = new JSONObject(body.toString());
        JSONObject data = root.optJSONObject("data");
        if (data == null) return;
        JSONArray items = data.optJSONArray("items");
        if (items == null) return;

        Set<String> seen = readSeen();
        boolean primed = prefs().getBoolean(KEY_PRIMED, false);

        if (!primed) {
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.optJSONObject(i);
                if (item == null) continue;
                if (!item.isNull("readAt")) continue;
                seen.add(String.valueOf(item.opt("id")));
            }
            writeSeen(seen);
            prefs().edit().putBoolean(KEY_PRIMED, true).apply();
            return;
        }

        for (int i = 0; i < items.length(); i++) {
            JSONObject item = items.optJSONObject(i);
            if (item == null) continue;
            if (!item.isNull("readAt")) continue;
            String id = String.valueOf(item.opt("id"));
            if (seen.contains(id)) continue;
            seen.add(id);
            showAlert(
                id,
                item.optString("title", "اعلان جدید"),
                item.optString("body", "")
            );
        }
        writeSeen(seen);
    }

    private void showAlert(String id, String title, String body) {
        Intent launch = new Intent(this, MainActivity.class);
        launch.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi =
            PendingIntent.getActivity(
                this,
                toNotificationId(id),
                launch,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

        Notification notification =
            new NotificationCompat.Builder(this, ALERT_CHANNEL_ID)
                .setContentTitle(title == null || title.isEmpty() ? "اعلان جدید" : title)
                .setContentText(body == null ? "" : body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body == null ? "" : body))
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .build();

        NotificationManagerCompat.from(this).notify(toNotificationId(id), notification);
    }

    /** Same 32-bit hash as the Capacitor JS helper. */
    private static int toNotificationId(String notificationId) {
        int hash = 0;
        for (int i = 0; i < notificationId.length(); i++) {
            hash = 31 * hash + notificationId.charAt(i);
        }
        int id = Math.abs(hash);
        return id == 0 ? 1 : id;
    }
}
