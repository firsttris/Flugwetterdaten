import { afterEach, expect, test } from "bun:test";
import { resetApp } from "../src/lib/push";

const globals = ["navigator", "window", "caches"] as const;
const originals = globals.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const);

afterEach(() => {
  for (const [name, descriptor] of originals) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor);
    else delete (globalThis as Record<string, unknown>)[name];
  }
});

/** Browser mit einem Service Worker; mit dessen Abmeldung endet auch die Push-Anmeldung. */
function browser(update: () => Promise<void> = async () => {}) {
  const state = { pushActive: true, updated: false, cacheNames: ["alt"], href: "" };
  const registration = {
    unregister: async () => ((state.pushActive = false), true),
    update: async () => (await update(), void (state.updated = true)),
  };
  const caches = {
    keys: async () => [...state.cacheNames],
    delete: async (name: string) => ((state.cacheNames = state.cacheNames.filter((n) => n !== name)), true),
  };
  const location = {
    pathname: "/",
    set href(value: string) {
      state.href = value;
    },
  };
  const values = { navigator: { serviceWorker: { getRegistrations: async () => [registration] } }, window: { caches, location }, caches };
  for (const [name, value] of Object.entries(values)) Object.defineProperty(globalThis, name, { value, configurable: true });
  return state;
}

test("Zurücksetzen lässt die Push-Anmeldung bestehen, leert den Cache und lädt neu", async () => {
  const state = browser();
  await resetApp();
  expect(state.pushActive).toBe(true);
  expect(state.updated).toBe(true);
  expect(state.cacheNames).toEqual([]);
  expect(state.href).toStartWith("/?reset=");
});

test("Zurücksetzen lädt auch neu, wenn der Service Worker nicht aktualisiert werden kann", async () => {
  const state = browser(async () => {
    throw new Error("offline");
  });
  await resetApp();
  expect(state.href).toStartWith("/?reset=");
});
