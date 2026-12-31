/* CoachOS alerts: shows phone notifications (they also appear on Apple Watch). No caching, so app updates show right away. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'New message', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'coach', renotify: true, data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = (target.match(/[?&]open=(\w+)/) || [])[1];
    for (const c of list) if (c.url.startsWith(self.registration.scope)) { if (open) c.postMessage({ open }); return c.focus(); }
    return self.clients.openWindow(target);
  }));
});
