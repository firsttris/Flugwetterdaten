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
      delete: async (name: string) => void store.delete(name),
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
  const run = async (now: Date, wdir: number, { pushStatus = 201, forecastDown = false } = {}) => {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("aviationweather")) return Response.json([{ obsTime: now.getTime() / 1000 - 600, wdir, wspd: 17 }]);
      if (url.includes("open-meteo") && forecastDown) return new Response(null, { status: 502 });
      if (url.includes("open-meteo"))
        return Response.json({
          hourly: { time: ["2027-01-01T13:00"], wind_speed_10m: [20], wind_gusts_10m: [28], wind_direction_10m: [45] },
          daily: { time: ["2026-12-31"], sunrise: ["2026-12-31T08:15"], sunset: ["2026-12-31T16:40"] },
        });
      pushes++;
      return new Response(null, { status: pushStatus });
    }) as typeof fetch;
    await runAlarm(env, now);
  };
  const message = () => (JSON.parse([...store.values()][0]) as Stored).message;
  return { run, subscribe, message, pushes: () => pushes, registered: () => store.size };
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

// Nach einem Fehlschlag wartet der Lauf eine Sekunde, weil KV nur so oft in denselben Schlüssel schreibt
const SLOW = 20_000;
const MORNING = (minutes: number) => at(-8 * 60 + minutes);

test.each([500, 429])("nach Status %i kommt die Nachricht im nächsten Lauf, danach keine zweite", async (pushStatus) => {
  const d = await device({ forecastAlarm: false });
  await d.run(MORNING(0), 50, { pushStatus });
  await d.subscribe(); // App geöffnet: der Zähler bleibt
  await d.run(MORNING(30), 50);
  await d.run(MORNING(60), 50);
  expect(d.pushes()).toBe(2);
  expect(d.message().body).toBe(WIND("10:20"));
}, SLOW);

test("nach drei Fehlschlägen ist Schluss", async () => {
  const d = await device({ forecastAlarm: false });
  for (let i = 0; i < 5; i++) await d.run(MORNING(i * 30), 50, { pushStatus: 503 });
  expect(d.pushes()).toBe(3);
}, SLOW);

test.each([201, 403])("Status %i wird nicht wiederholt", async (pushStatus) => {
  const d = await device({ forecastAlarm: false });
  await d.run(MORNING(0), 50, { pushStatus });
  await d.run(MORNING(30), 50);
  expect(d.pushes()).toBe(1);
});

test.each([404, 410])("Status %i meldet das Gerät weiter ab", async (pushStatus) => {
  const d = await device();
  await d.run(MORNING(0), 50, { pushStatus });
  expect(d.registered()).toBe(0);
});

test("eine fehlgeschlagene Vorhersage-Nachricht wird am selben Abend wiederholt", async () => {
  const d = await device();
  await d.run(NOW, 270, { pushStatus: 500 });
  await d.run(at(30), 270);
  await d.run(at(60), 270);
  expect(d.pushes()).toBe(2);
  expect(d.message().body).toBe(FORECAST);
}, SLOW);

test("ohne Open-Meteo um 18 Uhr kommt die Vorhersage in einem späteren Lauf, einmal", async () => {
  const d = await device();
  await d.run(NOW, 270, { forecastDown: true });
  await d.run(at(150), 270); // 20:30
  await d.run(at(160), 270);
  expect(d.pushes()).toBe(1);
  expect(d.message().body).toBe(FORECAST);
});

test("ab 21 Uhr kommt keine Vorhersage mehr", async () => {
  const d = await device();
  await d.run(NOW, 270, { forecastDown: true });
  await d.run(at(180), 270);
  expect(d.pushes()).toBe(0);
});
