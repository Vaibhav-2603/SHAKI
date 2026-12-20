import { api } from "./api";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i);
  return out;
}

let registrationPromise = null;

export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  if (!registrationPromise) {
    registrationPromise = navigator.serviceWorker.register("/service-worker.js").catch((e) => {
      console.warn("SW register failed", e);
      return null;
    });
  }
  return registrationPromise;
}

export async function enablePush(userId) {
  try {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      return { ok: false, reason: "unsupported" };
    }
    if (Notification.permission === "denied") return { ok: false, reason: "denied" };
    if (Notification.permission !== "granted") {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return { ok: false, reason: "permission-not-granted" };
    }

    const reg = await registerServiceWorker();
    if (!reg) return { ok: false, reason: "sw-failed" };

    const { data } = await api.get("/push/vapid-public-key");
    if (!data.public_key) return { ok: false, reason: "no-vapid" };

    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(data.public_key),
      });
    }

    await api.post("/push/subscribe", { user_id: userId, subscription: sub.toJSON() });
    return { ok: true };
  } catch (e) {
    console.warn("enablePush failed", e);
    return { ok: false, reason: "error", error: e?.message };
  }
}
