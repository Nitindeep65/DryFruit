// Shows the message about a new order on the owner's device. It is registered only when the owner switches
// messages on at /admin/settings, and only for /admin, so shoppers never load it. Messages arrive empty.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  event.waitUntil(
    self.registration.showNotification("ValleyNuts", {
      body: "A new order has come in. Press to see it.",
      icon: "/logo-mark.png",
      // A second order takes the place of the first message, and still makes a sound.
      tag: "new-order",
      renotify: true,
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window" });
      const open = windows.find(({ url }) => new URL(url).pathname.startsWith("/admin"));
      if (!open) return self.clients.openWindow("/admin/orders");
      await open.focus();
      return open.navigate("/admin/orders").catch(() => {});
    })()
  );
});
