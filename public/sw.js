/* Minimal service worker so the app meets Chromium installability criteria.
 * No offline caching yet — fetch is a pass-through. */
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Intentionally empty: presence of a fetch listener is enough for installability.
});
