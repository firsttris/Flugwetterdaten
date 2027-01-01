import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FlightWeather } from "../src/components/flight-weather";
import type { Metar } from "../src/lib/api";

const NOW = Date.parse("2027-01-01T12:00:00Z");

function flight(fltCat: string, ageMinutes: number) {
  const metar = { obsTime: NOW / 1000 - ageMinutes * 60, fltCat, temp: 4, dewp: 1, altim: 1019, visib: "6+", clouds: [], rawOb: "METAR EDSB" } as unknown as Metar;
  return renderToStaticMarkup(<FlightWeather metar={metar} taf={null} error={null} unit="kn" now={NOW} />);
}

test("bis 90 Minuten ist „VFR“ grün", () => {
  const html = flight("VFR", 90);
  expect(html).toContain(">VFR</span>");
  expect(html).toContain("bg-good");
});

test("ein altes „VFR“ wird zu „Veraltet“", () => {
  const html = flight("VFR", 91);
  expect(html).toContain(">Veraltet</span>");
  expect(html).not.toContain(">VFR");
  expect(html).not.toContain("bg-good");
});

test.each(["MVFR", "IFR", "LIFR"])("eine alte Warnung „%s“ bleibt und heißt veraltet", (fltCat) => {
  expect(flight(fltCat, 91)).toContain(`>${fltCat} · veraltet</span>`);
});

test("ohne Messzeit ist ein „VFR“ keine Entwarnung", () => {
  const html = flight("VFR", Number.NaN);
  expect(html).toContain(">Veraltet</span>");
  expect(html).not.toContain("bg-good");
});
