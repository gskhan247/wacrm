// Minimal service worker so Android treats the CRM as an installable app.
// It deliberately caches nothing: the CRM is always live data and the
// host CDN has served stale HTML before. Pass-through only.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
