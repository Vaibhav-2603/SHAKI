// Lightweight browser Notifications wrapper (in-tab / when browser is open).
// Full Web Push (works when tab closed) needs VAPID keys + service worker — planned P1.
export async function ensureNotifPermission() {
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  try {
    return await Notification.requestPermission();
  } catch { return "denied"; }
}

export function notify(title, body, opts = {}) {
  if (!("Notification" in window) || Notification.permission !== "granted") return null;
  try {
    return new Notification(title, {
      body,
      icon: opts.icon || "/favicon.ico",
      badge: "/favicon.ico",
      tag: opts.tag || "shaki",
      silent: opts.silent || false,
    });
  } catch { return null; }
}
