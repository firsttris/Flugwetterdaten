import { afterEach, expect, test } from "bun:test";
import { runAlarm, type Env } from "../worker/src/index";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

// 18:00 Uhr in Deutschland (Winterzeit)
const NOW = new Date("2026-12-31T17:00:00Z");

/** Ein Lauf mit angemeldetem Gerät, Nord-Ost im METAR und in der Vorhersage für morgen. */
async function alarmAt18({ forecastAlarm }: { forecastAlarm: boolean }) {
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
  const store = new Map([
    [
      "sub:1",
      JSON.stringify({
        endpoint: "https://push.example/1",
        prefs: { minWind: 12, daytime: false, freq: 1, forecastAlarm, unit: "kn" },
        lastSent: 0,
        lastSentDay: "",
        lastForecastDay: "",
        message: null,
      }),
    ],
  ]);
  const env = {
    SUBSCRIPTIONS: {
      list: async () => ({ keys: [...store.keys()].map((name) => ({ name })), list_complete: true }),
      get: async (name: string) => JSON.parse(store.get(name)!),
      put: async (name: string, value: string) => void store.set(name, value),
    },
    VAPID_PRIVATE_KEY: JSON.stringify(await crypto.subtle.exportKey("jwk", keys.privateKey)),
    VAPID_PUBLIC_KEY: "public",
    VAPID_SUBJECT: "https://example.org",
  } as unknown as Env;

  let pushes = 0;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("aviationweather")) return Response.json([{ obsTime: NOW.getTime() / 1000 - 600, wdir: 50, wspd: 17 }]);
    if (url.includes("open-meteo"))
      return Response.json({
        hourly: { time: ["2027-01-01T13:00"], wind_speed_10m: [20], wind_gusts_10m: [28], wind_direction_10m: [45] },
        daily: { time: ["2026-12-31"], sunrise: ["2026-12-31T08:15"], sunset: ["2026-12-31T16:40"] },
      });
    pushes++;
    return new Response(null, { status: 201 });
  }) as typeof fetch;

  await runAlarm(env, NOW);
  return { pushes, message: JSON.parse(store.get("sub:1")!).message as { title: string; body: string } };
}

test("aktueller Wind um 18 Uhr verdrängt die Vorhersage nicht", async () => {
  const { pushes, message } = await alarmAt18({ forecastAlarm: true });
  // Der Push ist leer und der Service Worker zeigt nur eine Nachricht: beides muss in ihr stehen
  expect(pushes).toBe(1);
  expect(message.title).toBe("Rheinmünster Wind");
  expect(message.body).toBe("17 kn aus 050° · METAR 17:50 Uhr\nMorgen 13–14 Uhr, bis 20 kn aus 045° (Vorhersage)");
});

test("ohne Vorhersage-Alarm kommt nur der aktuelle Wind", async () => {
  const { message } = await alarmAt18({ forecastAlarm: false });
  expect(message.body).toBe("17 kn aus 050° · METAR 17:50 Uhr");
});
