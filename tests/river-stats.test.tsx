import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { RiverStats } from "../src/components/river-stats";
import type { River } from "../src/lib/api";

const hochwasser = (floodState: River["floodState"]) => {
  const river: River = { level: 412, levelYesterday: null, levelTime: new Date(0), flow: null, flowTime: null, floodState };
  return renderToStaticMarkup(<RiverStats river={{ data: river, error: null }} temp={{ data: null, error: null }} />);
};

describe("Hochwasser-Kachel", () => {
  test("ohne Einordnung steht „Unbekannt“ da, nicht grün „Normal“", () => {
    const html = hochwasser("unknown");
    expect(html).toContain("Unbekannt");
    expect(html).not.toContain("Normal");
    expect(html).not.toContain("bg-good");
  });

  test("eine normale Einordnung bleibt grün „Normal“", () => {
    const html = hochwasser("normal");
    expect(html).toContain("Normal");
    expect(html).toContain("bg-good");
  });
});
