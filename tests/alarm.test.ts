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
  let broken = "";
  const env = {
    SUBSCRIPTIONS: {
      list: async () => ({ keys: [...store.keys()].map((name) => ({ name })), list_complete: true }),
      get: async (name: string) => (store.has(name) ? JSON.parse(store.get(name)!) : null),
      put: async (name: string, value: string) => {
        if (broken && value.includes(broken)) throw new Error("KV PUT failed");
        store.set(name, value);
      },
      delete: async (name: string) => void store.delete(name),
    },
    VAPID_PRIVATE_KEY: JSON.stringify(await crypto.subtle.exportKey("jwk", keys.privateKey)),
    VAPID_PUBLIC_KEY: "public",
    VAPID_SUBJECT: "https://example.org",
  } as unknown as Env;

  const post = (path: string, body: object) =>
    worker.fetch(new Request(`https://worker.example${path}`, { method: "POST", body: JSON.stringify(body) }), env, {} as ExecutionContext);
  const subscribe = ({ endpoint = "https://push.example/1", minWind = 12 } = {}) =>
    post("/subscribe", { subscription: { endpoint }, prefs: { minWind, daytime: false, freq, forecastAlarm, unit: "kn" } });
  const unsubscribe = () => post("/unsubscribe", { endpoint: "https://push.example/1" });
  await subscribe();

  let pushes = 0;
  const run = async (now: Date, wdir: number, { pushStatus = 201, forecastDown = false, during = async (): Promise<unknown> => {} } = {}) => {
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
      await during();
      return new Response(null, { status: pushStatus });
    }) as typeof fetch;
    await runAlarm(env, now);
  };
  const message = () => (JSON.parse([...store.values()][0]) as Stored).message;
  const records = () => [...store.values()].map((value) => JSON.parse(value) as { endpoint: string; prefs: { minWind: number }; lastSentDay: string });
  const breakWrites = (endpoint: string) => void (broken = endpoint);
  return { run, subscribe, unsubscribe, message, records, breakWrites, pushes: () => pushes, registered: () => store.size };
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

test("wer sich während eines Fehlschlags abmeldet, bleibt abgemeldet", async () => {
  const d = await device({ forecastAlarm: false });
  await d.run(MORNING(0), 50, { pushStatus: 500, during: d.unsubscribe });
  expect(d.registered()).toBe(0);
}, SLOW);

test("während eines Fehlschlags geänderte Einstellungen bleiben", async () => {
  const d = await device({ forecastAlarm: false });
  await d.run(MORNING(0), 50, { pushStatus: 500, during: () => d.subscribe({ minWind: 25 }) });
  expect(d.records()[0]).toMatchObject({ prefs: { minWind: 25 }, lastSentDay: "" });
}, SLOW);

test("ein Speicherfehler bei einem Gerät trifft die anderen nicht", async () => {
  const d = await device({ forecastAlarm: false });
  await d.subscribe({ endpoint: "https://push.example/2" });
  await d.subscribe({ endpoint: "https://push.example/3" });
  d.breakWrites("push.example/2");
  await d.run(MORNING(0), 50, { pushStatus: 500 });
  expect(d.pushes()).toBe(2); // 1 und 3
  expect(d.records()[0].lastSentDay).toBe(""); // 1 wird wiederholt
}, SLOW);

test("eine mit dem aktuellen Wind zugestellte Vorhersage kommt nicht noch einmal", async () => {
  const d = await device();
  await d.run(NOW, 270, { pushStatus: 500 });
  await d.run(at(30), 50, { forecastDown: true });
  expect(d.message().body).toBe(`${WIND("18:20")}\nMorgen ${FORECAST}`);
  await d.run(at(60), 50);
  expect(d.pushes()).toBe(2);
}, SLOW);

test("scheitert auch diese Nachricht, wird die Vorhersage weiter nachgeholt", async () => {
  const d = await device();
  await d.run(NOW, 270, { pushStatus: 500 });
  await d.run(at(30), 50, { forecastDown: true, pushStatus: 500 });
  await d.run(at(60), 270);
  expect(d.pushes()).toBe(3);
}, SLOW);
