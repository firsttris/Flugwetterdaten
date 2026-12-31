---
description: Wie die Webseite auf GitHub Pages, der Cloudflare Worker und die Datenquellen zusammenspielen.
---

# Aufbau

Eine statische Webseite auf GitHub Pages und ein kleiner Cloudflare Worker, ohne Datenbank und eigenen
Server.

```mermaid
flowchart LR
  subgraph Gerät
    App["Webseite (React)<br/>wetter.teufel-it.de"]
    SW["Service Worker<br/>sw.js"]
  end
  subgraph Cloudflare
    W["Worker<br/>METAR/TAF-Proxy, Wind-Alarm"]
    KV[("KV-Speicher<br/>angemeldete Geräte")]
  end
  AW["aviationweather.gov<br/>METAR, TAF"]
  OM["Open-Meteo<br/>ICON-Vorhersage"]
  PO["Pegelonline<br/>Pegel, Abfluss"]
  LU["LUBW<br/>Wassertemperatur"]
  PS["Push-Dienst<br/>(Google, Apple, Mozilla)"]

  App -->|/metar, /taf| W --> AW
  App --> OM
  App --> PO
  App --> LU
  App -->|/subscribe| W
  W --- KV
  W -->|alle 30 Min: Push| PS --> SW
  SW -->|/message| W
```

## Webseite

| Bereich | Umsetzung |
|---|---|
| Technik | Vite, React 19 (im Build durch TanStack Redact ersetzt, gleiche API), TypeScript, Tailwind CSS 4, Komponenten im Stil von shadcn/ui auf Radix |
| Daten | direkt aus dem Browser; METAR und TAF über den Worker, weil aviationweather.gov keinen Abruf aus dem Browser erlaubt |
| Aktualisierung | `usePolling`: METAR und Pegel alle 5 Minuten; TAF, Vorhersage und Wassertemperatur alle 30 Minuten; alles beim Zurückkehren in die App |
| Einstellungen | im `localStorage` unter `rm-settings` |
| Zeiten | immer `Europe/Berlin`, unabhängig vom Gerät |
| Schrift | Geist, mit der App ausgeliefert (kein Google Fonts) |

| Datei | Inhalt |
|---|---|
| `src/lib/config.ts` | Worker-Adresse, Position, grüner Bereich, Ladetakt |
| `src/lib/api.ts` | Abruf und Umrechnung aller Quellen |
| `src/lib/units.ts` | Einheiten, Himmelsrichtungen, Windfinder-Farben, Zeitformat |
| `src/lib/push.ts` | Service Worker, Push-Anmeldung, Zurücksetzen |
| `src/components/` | die Karten: `wind-now`, `compass`, `wind-streaks`, `forecast`, `river-stats`, `flight-weather`, `settings-sheet` |
| `public/sw.js` | Service Worker: kein Offline-Cache, nur Push |

## Cloudflare Worker

Endpunkte in `worker/src/index.ts`:

| Methode und Pfad | Zweck |
|---|---|
| `GET /metar?hours=6` | METAR EDSB der letzten Stunden, 60 s im Cloudflare-Cache |
| `GET /taf` | TAF EDSB, 10 min im Cache |
| `GET /config` | öffentlicher VAPID-Schlüssel für die Push-Anmeldung |
| `POST /subscribe` | Gerät anmelden oder Einstellungen ändern |
| `POST /unsubscribe` | Gerät abmelden |
| `GET /message?endpoint=…` | Text der letzten Nachricht für dieses Gerät |

Ein **Cron alle 30 Minuten** (`runAlarm`) prüft den METAR und ab 18 Uhr die Vorhersage, siehe
[Wind-Alarm](wind-alarm.md#wie-die-prüfung-abläuft).

### Push ohne Inhalt

Der Worker schickt leere Pushes mit VAPID-Anmeldung, den Text holt der Service Worker über `/message`
ab. So braucht es keine Verschlüsselung des Inhalts und keine Bibliothek (`worker/src/push.ts`).

### Speicher

Je Gerät ein Eintrag im KV-Namespace `SUBSCRIPTIONS`, Schlüssel `sub:<SHA-256 der Push-Adresse>`:

- Push-Adresse
- Einstellungen: Mindestwind, tagsüber, Häufigkeit, Vorhersage-Alarm, Einheit
- Zeitpunkt und Text der letzten Nachricht, die Texte dieses Tages
- Zahl der heute fehlgeschlagenen Versuche zum aktuellen Wind

Meldet der Push-Dienst `404` oder `410`, wird der Eintrag gelöscht.
Vorübergehende Fehler: [Wind-Alarm](wind-alarm.md#wie-die-prüfung-abläuft).
