import { afterEach, expect, test } from "bun:test";
import { DEFAULT_SETTINGS } from "../src/hooks/use-settings";
import { restorePush } from "../src/lib/push";

const globals = ["navigator", "window", "Notification", "fetch"] as const;
const originals = globals.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);

afterEach(() => {
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete (globalThis as Record<string, unknown>)[name];
  }
});

function browser({ subscribed = false, permission = "granted" } = {}) {
  const posts: string[] = [];
  let subscription = subscribed ? { toJSON: () => ({ endpoint: "https://push.example/alt" }) } : null;
  const pushManager = {
    getSubscription: async () => subscription,
    subscribe: async () => (subscription = { toJSON: () => ({ endpoint: "https://push.example/neu" }) }),
  };
  const Notification = { permission, requestPermission: async () => permission };
  const fetch = async (url: string, init?: RequestInit) => {
    if (init?.body) posts.push(String(init.body));
    return Response.json({ vapidPublicKey: "AAAA" });
  };
  const values = { navigator: { serviceWorker: { ready: Promise.resolve({ pushManager }) } }, window: { PushManager: true, Notification }, Notification, fetch };
  for (const [name, value] of Object.entries(values)) Object.defineProperty(globalThis, name, { value, configurable: true });
  return posts;
}

const on = { ...DEFAULT_SETTINGS, alarm: true };

test("fehlt bei eingeschaltetem Alarm die Push-Anmeldung, wird sie nachgeholt", async () => {
  const posts = browser();
  await restorePush(on);
  expect(posts.join()).toContain("https://push.example/neu");
});

test("nichts zu tun bei ausgeschaltetem Alarm, vorhandener Anmeldung oder fehlender Erlaubnis", async () => {
  for (const [setup, settings] of [
    [{}, DEFAULT_SETTINGS],
    [{ subscribed: true }, on],
    [{ permission: "default" }, on],
  ] as const) {
    const posts = browser(setup);
    await restorePush(settings);
    expect(posts).toEqual([]);
  }
});
