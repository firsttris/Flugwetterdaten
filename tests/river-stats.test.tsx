import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RiverStats } from "../src/components/river-stats";
import type { River } from "../src/lib/api";

const NOW = Date.parse("2026-12-31T12:00:00Z");
const HOUR = 3600_000;

const hochwasser = (floodState: River["floodState"], levelTime = new Date(NOW - HOUR / 4)) => {
  const river: River = { level: 412, levelYesterday: null, levelTime, flow: null, flowTime: null, floodState };
  return renderToStaticMarkup(<RiverStats river={{ data: river, error: null }} temp={{ data: null, error: null }} now={NOW} />);
};

describe("Hochwasser-Kachel", () => {
  test("ohne Einordnung steht „Unbekannt“ da, nicht grün „Normal“", () => {
    const html = hochwasser("unknown");
    expect(html).toContain("Unbekannt");
    expect(html).not.toContain("Normal");
    expect(html).not.toContain("bg-good");
  });

  test("eine normale Einordnung bleibt bis kurz vor 3 Stunden grün „Normal“", () => {
    const html = hochwasser("normal", new Date(NOW - 3 * HOUR + 60_000));
    expect(html).toContain("Normal");
    expect(html).toContain("bg-good");
  });

  test.each([
    ["3 Stunden alt", new Date(NOW - 3 * HOUR)],
    ["ohne Messzeit", new Date(Number.NaN)],
  ])("ein Wert %s ist keine Entwarnung", (_, levelTime) => {
    const html = hochwasser("normal", levelTime);
    expect(html).toContain("Veraltet");
    expect(html).not.toContain("Normal");
    expect(html).not.toContain("bg-good");
    expect(html).not.toContain("Invalid");
  });

  test("ein altes „Hochwasser“ bleibt eine Warnung und heißt veraltet", () => {
    const html = hochwasser("high", new Date(NOW - 5 * HOUR));
    expect(html).toContain("Hochwasser</span>");
    expect(html).toContain("bg-destructive");
    expect(html).toContain("veraltet");
  });
});
