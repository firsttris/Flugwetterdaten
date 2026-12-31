import { afterEach, expect, test } from "bun:test";
import worker, { runAlarm, type Env } from "../worker/src/index";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

// 18:00 Uhr in Deutschland (Winterzeit)
const NOW = new Date("2026-12-31T17:00:00Z");
const at = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

type Stored = { prefs: object; message: { title: string; body: string } };

/** Angemeldetes Gerät; jeder Aufruf von run ist ein Lauf des Cron mit dieser Windrichtung im METAR. */
async function device({ forecastAlarm = true, freq = 1 } = {}) {
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
  const store = new Map<string, string>();
  const env = {
    SUBSCRIPTIONS: {
      list: async () => ({ keys: [...store.keys()].map((name) => ({ name })), list_complete: true }),
      get: async (name: string) => (store.has(name) ? JSON.parse(store.get(name)!) : null),
      put: async (name: string, value: string) => void store.set(name, value),
    },
    VAPID_PRIVATE_KEY: JSON.stringify(await crypto.subtle.exportKey("jwk", keys.privateKey)),
    VAPID_PUBLIC_KEY: "public",
    VAPID_SUBJECT: "https://example.org",
  } as unknown as Env;

  const subscribe = () =>
    worker.fetch(
      new Request("https://worker.example/subscribe", {
        method: "POST",
        body: JSON.stringify({ subscription: { endpoint: "https://push.example/1" }, prefs: { minWind: 12, daytime: false, freq, forecastAlarm, unit: "kn" } }),
      }),
      env,
      {} as ExecutionContext,
    );
  await subscribe();

  let pushes = 0;
  const run = async (now: Date, wdir: number) => {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("aviationweather")) return Response.json([{ obsTime: now.getTime() / 1000 - 600, wdir, wspd: 17 }]);
      if (url.includes("open-meteo"))
        return Response.json({
          hourly: { time: ["2027-01-01T13:00"], wind_speed_10m: [20], wind_gusts_10m: [28], wind_direction_10m: [45] },
          daily: { time: ["2026-12-31"], sunrise: ["2026-12-31T08:15"], sunset: ["2026-12-31T16:40"] },
        });
      pushes++;
      return new Response(null, { status: 201 });
    }) as typeof fetch;
    await runAlarm(env, now);
  };
  const message = () => (JSON.parse([...store.values()][0]) as Stored).message;
  return { run, subscribe, message, pushes: () => pushes };
}

const WIND = (time: string) => `17 kn aus 050° · METAR ${time} Uhr`;
const FORECAST = "13–14 Uhr, bis 20 kn aus 045° (Vorhersage)";

// Der Push ist leer und der Service Worker zeigt nur eine Nachricht: beides muss in ihr stehen
test("aktueller Wind um 18 Uhr verdrängt die Vorhersage nicht", async () => {
  const d = await device();
  await d.run(NOW, 50);
  expect(d.pushes()).toBe(1);
  expect(d.message()).toEqual({ title: "Rheinmünster Wind", body: `${WIND("17:50")}\nMorgen ${FORECAST}` });
});

test("Wind nach der Vorhersage ersetzt sie nicht, auch nach geänderten Einstellungen", async () => {
  const d = await device();
  await d.run(NOW, 270);
  expect(d.message()).toEqual({ title: "Rheinmünster Wind morgen", body: FORECAST });
  await d.subscribe();
  await d.run(at(30), 50);
  expect(d.message()).toEqual({ title: "Rheinmünster Wind", body: `${WIND("18:20")}\nMorgen ${FORECAST}` });
});

test("die Vorhersage nach dem Wind behält ihn, mit seiner Uhrzeit", async () => {
  const d = await device();
  await d.run(at(-30), 50);
  await d.run(NOW, 50);
  expect(d.message()).toEqual({ title: "Rheinmünster Wind morgen", body: `${FORECAST}\nHeute: ${WIND("17:20")}` });
});

test("Texte von gestern kommen nicht wieder", async () => {
  const d = await device();
  await d.run(NOW, 50);
  await d.run(at(24 * 60 - 60), 50);
  expect(d.message().body).toBe(WIND("16:50"));
});

test("ohne Vorhersage-Alarm kommt nur der aktuelle Wind", async () => {
  const d = await device({ forecastAlarm: false });
  await d.run(NOW, 50);
  expect(d.message().body).toBe(WIND("17:50"));
});
