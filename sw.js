/* Clean-up worker. The old Portfolio OS site installed a service worker at this address that
 * cached its pages for offline use. Returning visitors' browsers fetch this file as its update:
 * it deletes those caches, unregisters itself and reloads open tabs, so everyone gets the
 * current site. The new site never registers a service worker itself. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: "window" })) client.navigate(client.url);
  })());
});
