---
description: App und Doku lokal starten, Projektstruktur, Checks, Screenshots und die Konstanten für einen anderen Spot.
---

# Entwicklung

Du brauchst [Bun](https://bun.sh) in der Version aus `packageManager` in `package.json`.

```bash
git clone https://github.com/firsttris/Flugwetterdaten && cd Flugwetterdaten
bun install
bun run dev
```

Die Seite spricht den produktiven Worker an. Für einen lokalen Worker, in zwei Terminals:

```bash
cd worker && bun install && bun run dev      # http://localhost:8787
VITE_API_BASE=http://localhost:8787 bun run dev
```

## Projektstruktur

```
src/                 Webseite (React, Tailwind, shadcn/ui-Komponenten in src/components/ui)
public/              statische Dateien: Manifest, Icons, Service Worker, Screenshots fürs Manifest
worker/              Cloudflare Worker (METAR/TAF-Proxy, Wind-Alarm)
docs/                diese Dokumentation und die Bilder für README und Doku
website/             baut docs/ als Website (Astro Starlight mit @speicherstadt/docs)
tests/               Tests (bun run test)
scripts/             Icons, Screenshots, Demo-Daten, Social Preview
.github/workflows/   CI, Deployment von App, Doku und Worker, Screenshots
```

## Checks

Vor jedem Push:

```bash
bun run build                                 # Typecheck und Build der App
bun run test                                  # Tests
(cd worker && bun run typecheck)              # Worker
(cd website && bun install && bun run build && bun run typecheck && bun run check:dist)  # Doku
```

## Dokumentation lokal

```bash
cd website && bun install
bun run dev                                   # http://localhost:4321/docs/
```

## Icons und Screenshots

| Befehl | Was |
|---|---|
| `bun run icons` | erzeugt `public/icon.svg` und `public/icons/*.png` aus `scripts/app-icons.mjs` |
| `bun run screenshots` | baut die App und nimmt mit `scripts/demo-data.mjs` alle Bilder in `docs/` und `public/screenshots/` auf |

Beide brauchen Chromium von Playwright; wird es nicht gefunden, den Pfad mit `CHROMIUM_PATH` angeben.
Feste Uhrzeit, Daten und ruhende Animationen sorgen für gleiche Bilder bei gleichem Aussehen.

## Einen anderen Spot einstellen

| Was | Wo |
|---|---|
| Flughafen (ICAO) | `worker/src/index.ts`: `STATION` |
| Position der Vorhersage | `src/lib/config.ts` und `worker/src/index.ts`: `SPOT` |
| Grüner Windbereich | `src/lib/config.ts` und `worker/src/index.ts`: `GREEN_SECTOR` |
| Pegel | `src/lib/api.ts`: `PEGEL` (Pegelonline-Kürzel) |
| Wassertemperatur | `src/lib/api.ts`: `fetchWaterTemp` (LUBW-Messstelle) |
| Texte und Links | `src/App.tsx` und die Karten in `src/components/` |
