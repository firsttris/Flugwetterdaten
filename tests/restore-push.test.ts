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

function browser({ permission = "granted", failures = 0 } = {}) {
  const posts: string[] = [];
  let subscription: { toJSON: () => object } | null = null;
  const pushManager = {
    getSubscription: async () => subscription,
    subscribe: async () => (subscription = { toJSON: () => ({ endpoint: "https://push.example/neu" }) }),
  };
  const Notification = { permission, requestPermission: async () => permission };
  const fetch = async (url: string, init?: RequestInit) => {
    if (init?.body) {
      if (failures-- > 0) return new Response(null, { status: 500 });
      posts.push(String(init.body));
    }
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

test("scheitert die Anmeldung beim Server, klappt sie beim nächsten Öffnen", async () => {
  const posts = browser({ failures: 1 });
  await expect(restorePush(on)).rejects.toThrow("500");
  await restorePush(on);
  expect(posts.join()).toContain("https://push.example/neu");
});

test("nichts zu tun bei ausgeschaltetem Alarm oder fehlender Erlaubnis", async () => {
  for (const [setup, settings] of [
    [{}, DEFAULT_SETTINGS],
    [{ permission: "default" }, on],
  ] as const) {
    const posts = browser(setup);
    await restorePush(settings);
    expect(posts).toEqual([]);
  }
});
