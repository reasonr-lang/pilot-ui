// The device's push token, shared by the push token inputs of both catalogs.

type Env = Record<string, string | undefined>;
export const env: Env = (import.meta as unknown as { env?: Env }).env ?? {};

/** Where the device keeps its token. */
export const storageKey = "fareline.device";

/** A token of the device: kept across visits, made once. */
export function deviceToken(storage: Pick<Storage, "getItem" | "setItem"> = window.localStorage): string {
  const kept = storage.getItem(storageKey);
  if (kept) return kept;
  const bytes = new Uint8Array(12);
  // getRandomValues works on plain HTTP too, unlike randomUUID.
  crypto.getRandomValues(bytes);
  const token = "web-" + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  storage.setItem(storageKey, token);
  return token;
}

/**
 * pushKey is the company's push key: the engine's (the manifest's pushKey,
 * ingress.ui.push_key, compiler plan 0053, U4), else the build's
 * VITE_PUSH_KEY.
 */
export function pushKey(manifest: unknown): string {
  return (manifest as { pushKey?: string } | undefined)?.pushKey || env.VITE_PUSH_KEY || "";
}

/** The browser's push subscription, when the company has a push key and the app a service worker. */
export async function subscription(key: string): Promise<string | null> {
  if (!key || !("serviceWorker" in navigator) || !("PushManager" in window)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return null;
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  return JSON.stringify(sub);
}

