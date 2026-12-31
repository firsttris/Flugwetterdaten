---
description: "App, Doku und Worker veröffentlichen: Workflows, GitHub Pages, Secrets, VAPID-Schlüssel und Screenshots."
---

# Betrieb und Deployment

Nach einem Merge auf `main` veröffentlichen GitHub Actions die neue Version in wenigen Minuten.

| Workflow | Wann | Was |
|---|---|---|
| `ci.yml` | jeder Pull Request und Push auf `main` | baut und testet die App, prüft den Worker, baut und prüft die Doku |
| `deploy.yml` | Push auf `main` | veröffentlicht App (`dist/`) und Doku (`dist/docs/`) auf GitHub Pages |
| `deploy-worker.yml` | Push auf `main` mit Änderungen in `worker/` | Typecheck und `wrangler deploy`, setzt den privaten VAPID-Schlüssel |
| `compat-date.yml` | Push auf `renovate/**`, der `worker/bun.lock` ändert | setzt `compatibility_date` in `worker/wrangler.toml` passend zu wrangler und startet die CI |
| `screenshots.yml` | von Hand | nimmt alle Bilder neu auf und committet die geänderten |

Neue Versionen von wrangler (einmal im Monat), `@cloudflare/workers-types` und Bun schlägt Renovate als
Pull Request vor (`.github/renovate.json5`).

## GitHub Pages

- **Settings → Pages → Source:** „GitHub Actions“.
- **Custom domain:** `wetter.teufel-it.de`, **Enforce HTTPS** an. `public/CNAME` allein reicht mit
  dieser Quelle nicht.
- Die Domain läuft über Cloudflare. Hängt die DNS-Prüfung bei GitHub, den Eintrag auf „DNS only“
  stellen, bis Prüfung und Zertifikat grün sind.

Die App liegt unter `/`, die Dokumentation unter `/docs/`.

## Cloudflare Worker

Einmal einrichten, danach aktualisiert die CI den Worker:

1. **API-Token** bei Cloudflare unter *My Profile → API Tokens*, Vorlage „Edit Cloudflare Workers“.
2. **GitHub Secrets** unter *Settings → Secrets and variables → Actions*:

    | Secret | Inhalt |
    |---|---|
    | `CLOUDFLARE_API_TOKEN` | das Token aus Schritt 1 |
    | `CLOUDFLARE_ACCOUNT_ID` | Konto-ID aus dem Cloudflare-Dashboard |
    | `VAPID_PRIVATE_KEY` | privater VAPID-Schlüssel (JSON) für den Wind-Alarm |

3. **KV-Speicher** `SUBSCRIPTIONS` anlegen (`bunx wrangler kv namespace create SUBSCRIPTIONS`), die ID
   in `worker/wrangler.toml` eintragen.
4. **VAPID-Schlüssel** mit `bun run vapid` erzeugen: den öffentlichen in `worker/wrangler.toml` bei
   `VAPID_PUBLIC_KEY`, den privaten als Secret `VAPID_PRIVATE_KEY`. Beide aus demselben Lauf.

Der Worker heißt `silent-night-c341`, die Webseite erreicht ihn unter
`https://silent-night-c341.tristanteufel.workers.dev` (`src/lib/config.ts`, überschreibbar mit
`VITE_API_BASE`).

> [!WARNING]
> Ein neuer VAPID-Schlüssel macht alle Anmeldungen ungültig. Alle Nutzer müssen den Wind-Alarm neu
> einschalten.

## Screenshots

Nach einer sichtbaren Änderung: **Actions → Update screenshots → Run workflow**. Der gemeinsame
Workflow aus [firsttris/workflows](https://github.com/firsttris/workflows) nimmt die Bilder im
Playwright-Image mit festen Demo-Daten auf und committet nur die geänderten.

## Repository-Einstellungen

| Einstellung | Wert |
|---|---|
| Description | Wind, Vorhersage und Rhein-Pegel an der NATO-Rampe Rheinmünster, mit Wind-Alarm aufs Handy |
| Website | `https://wetter.teufel-it.de` |
| Topics | `pwa`, `react`, `tailwindcss`, `shadcn-ui`, `cloudflare-workers`, `web-push`, `metar`, `taf`, `wind`, `windsurfing`, `wingfoil`, `parawing`, `weather`, `rhein`, `pegel`, `open-meteo` |
| Social preview | `docs/social-preview.png` |
