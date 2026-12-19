self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const d = event.notification.data || {};

  if (event.action === 'read' && d.dbBase && d.msgPath) {
    event.waitUntil(
      fetch(d.dbBase + d.msgPath + '/readBy/' + d.myUser.id + '.json', { method: 'PUT', body: 'true' })
    );
    return;
  }

  if (event.action === 'reply' && event.reply && d.dbBase && d.chatPath) {
    const payload = {
      senderId: d.myUser.id,
      nick: d.myUser.nick,
      verified: !!d.myUser.verified,
      avatar: d.myUser.avatar || '😎',
      text: event.reply,
      time: Date.now()
    };
    event.waitUntil(
      Promise.all([
        fetch(d.dbBase + d.msgPath + '/readBy/' + d.myUser.id + '.json', { method: 'PUT', body: 'true' }),
        fetch(d.dbBase + d.chatPath + '.json', { method: 'POST', body: JSON.stringify(payload) })
      ])
    );
    return;
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow && d.url) return self.clients.openWindow(d.url);
    })
  );
});
