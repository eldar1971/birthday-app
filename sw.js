const CACHE_NAME = 'birthday-v1';

self.addEventListener('install', e => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('periodicsync', e => {
  if (e.tag === 'check-birthdays') {
    e.waitUntil(checkBirthdays());
  }
});

// Fallback: use regular timer via message
self.addEventListener('message', e => {
  if (e.data === 'check') checkBirthdays();
});

async function checkBirthdays() {
  const clients = await self.clients.matchAll();
  if (clients.length > 0) {
    // Page is open, let it handle notifications
    return;
  }
  // If no clients open, we can't access localStorage from SW
  // Notifications will be handled by the page itself
}

// Show notification when requested by the page
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'notify') {
    self.registration.showNotification('🎂 תזכורת יום הולדת!', {
      body: e.data.body,
      icon: '🎂',
      badge: '🎂',
      vibrate: [200, 100, 200],
      tag: 'birthday-' + e.data.name,
      renotify: true,
      requireInteraction: true
    });
  }
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      if (clients.length > 0) {
        return clients[0].focus();
      }
      return self.clients.openWindow('./birthday-reminder.html');
    })
  );
});
