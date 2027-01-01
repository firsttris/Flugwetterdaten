import { afterAll, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { WindNow } from "../src/components/wind-now";
import type { Metar } from "../src/lib/api";

const original = globalThis.matchMedia;
globalThis.matchMedia = (() => ({ matches: true })) as unknown as typeof matchMedia;
afterAll(() => {
  globalThis.matchMedia = original;
});

const NOW = Date.parse("2026-12-31T12:00:00Z");

/** Die Karte „Wind jetzt“ mit Nord-Ost im METAR dieses Alters. */
function windNow(ageMinutes: number) {
  const metar = { obsTime: NOW / 1000 - ageMinutes * 60, wdir: 50, wspd: 17 } as Metar;
  return renderToStaticMarkup(<WindNow metars={[metar]} error={null} unit="kn" now={NOW} />);
}

// Gradzahl und Nadel; die Markierung des grünen Bereichs im Kompass bleibt immer
const greenNumber = /text-good[^"]*">050°/;
const greenNeedle = 'L97 100 Z" fill="var(--good)"';

test("bis 90 Minuten ist Nord-Ost grün", () => {
  const html = windNow(90);
  expect(html).toMatch(greenNumber);
  expect(html).toContain(greenNeedle);
});

test("ein älterer METAR ist nicht mehr grün", () => {
  const html = windNow(91);
  expect(html).toContain("050°");
  expect(html).not.toMatch(greenNumber);
  expect(html).not.toContain(greenNeedle);
});

test("der Punkt neben „Wind jetzt“ pulsiert nur bei frischem METAR", () => {
  expect(windNow(90)).toContain("animate-live-ping");
  expect(windNow(91)).not.toContain("animate-live-ping");
});

test("ohne METAR pulsiert der Punkt nicht", () => {
  const html = renderToStaticMarkup(<WindNow metars={null} error={new Error("offline")} unit="kn" now={NOW} />);
  expect(html).not.toContain("animate-live-ping");
});

test("ohne Messzeit gilt der METAR als veraltet, ohne „Invalid Date“", () => {
  const metar = (obsTime?: number) => ({ obsTime, wdir: 50, wspd: 17 }) as Metar;
  const html = renderToStaticMarkup(<WindNow metars={[metar(), metar(NOW / 1000 - 1800), metar(NOW / 1000 - 3600)]} error={null} unit="kn" now={NOW} />);
  expect(html).not.toContain("animate-live-ping");
  expect(html).not.toMatch(greenNumber);
  expect(html).not.toContain(greenNeedle);
  expect(html).toContain("Messzeit fehlt");
  expect(html).not.toMatch(/Invalid|NaN/);
});
