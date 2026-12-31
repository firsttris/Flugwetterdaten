import { afterEach, expect, test } from "bun:test";
import { disablePush } from "../src/lib/push";

const globals = ["navigator", "window", "Notification", "fetch"] as const;
const originals = globals.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);

afterEach(() => {
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete (globalThis as Record<string, unknown>)[name];
  }
});

function browser(fetch: () => Promise<Response>) {
  const state = { subscribed: true };
  const subscription = { endpoint: "https://push.example/1", unsubscribe: async () => !(state.subscribed = false) };
  const registration = { pushManager: { getSubscription: async () => subscription } };
  const values = { navigator: { serviceWorker: { getRegistration: async () => registration } }, window: { PushManager: true, Notification: {} }, Notification: {}, fetch };
  for (const [name, value] of Object.entries(values)) Object.defineProperty(globalThis, name, { value, configurable: true });
  return state;
}

test.each([
  ["mit 500 antwortet", async () => new Response(null, { status: 500 })],
  ["nicht erreichbar ist", async () => Promise.reject(new TypeError("offline"))],
])("wenn der Server %s, bleibt der Alarm an und die App sagt es", async (_, fetch) => {
  const state = browser(fetch);
  await expect(disablePush()).rejects.toThrow("der Wind-Alarm ist noch an");
  expect(state.subscribed).toBe(true);
});

test("nach der Abmeldung am Server endet auch die des Browsers", async () => {
  const state = browser(async () => Response.json({ ok: true }));
  await disablePush();
  expect(state.subscribed).toBe(false);
});
