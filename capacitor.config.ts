import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Emulator → host machine: http://10.0.2.2:3000
 * Physical device on same LAN → http://<your-pc-ip>:3000
 * Production default → https://tabloyar.com/login
 *
 *   CAPACITOR_SERVER_URL=http://10.0.2.2:3000/login npm run android:sync
 */
const serverUrl =
  process.env.CAPACITOR_SERVER_URL?.trim() || "https://tabloyar.com/login";
const isHttp = serverUrl.startsWith("http://");

const config: CapacitorConfig = {
  appId: "com.tabloyar.app",
  appName: "تابلویار",
  webDir: "www",
  server: {
    url: serverUrl,
    cleartext: isHttp,
    allowNavigation: [
      "tabloyar.com",
      "*.tabloyar.com",
      "back.tabloyar.com",
      "10.0.2.2",
      "localhost",
    ],
  },
  android: {
    allowMixedContent: isHttp,
    backgroundColor: "#FFFFFF",
  },
  plugins: {
    SystemBars: {
      // Cap 8 default; keep explicit so --safe-area-inset-* is injected on Android.
      insetsHandling: "css",
      // Dark clock / icons on light chrome.
      style: "LIGHT",
      initialViewportFitValueHint: "cover",
    },
  },
};

export default config;
