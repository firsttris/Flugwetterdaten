// docs/ as a website at https://wetter.teufel-it.de/docs/; most of it comes from @speicherstadt/docs
// (Speicherstadt/bausteine). .github/workflows/deploy.yml publishes it next to the app.
import { docsConfig } from "@speicherstadt/docs";
import { defineConfig } from "astro/config";
import { nav } from "./src/nav.ts";
import { APP, LANGUAGES, REPO, SITE } from "./src/site.ts";

export default defineConfig(
  docsConfig({
    // With the path /docs: everything lies below it, the app keeps the root
    site: SITE,
    title: "Wetter NATO-Rampe",
    description:
      "Wind, Vorhersage und Rhein-Pegel an der NATO-Rampe Rheinmünster, mit Wind-Alarm aufs Handy. Anleitung, Datenquellen, Aufbau und Betrieb.",
    languages: LANGUAGES,
    // The water colours of the app (src/index.css); as text 5.4:1 on white, 8.9:1 on black
    accent: { light: "#0e7490", dark: "#22b8d6" },
    repo: REPO,
    nav,
    // The pages use the anchors pymdownx.slugs made (umlauts stay)
    anchors: "unicode",
    footer: {
      claim: {
        de: "Wind, Vorhersage und Rhein-Pegel an der NATO-Rampe Rheinmünster.",
        en: "Wind, forecast and Rhine water level at the NATO-Rampe Rheinmünster.",
      },
      columns: [],
      legal: {
        text: { de: "Lizenz MIT · © Tristan Teufel und Mitwirkende", en: "MIT License · © Tristan Teufel and contributors" },
        links: [],
      },
    },
    files: ["*.png", "assets/icon.svg"],
    pictures: "screenshot*.png",
    previewImage: "social-preview.png",
    starlight: {
      logo: { src: "../docs/assets/icon.svg" },
      social: [
        { icon: "external", label: "Zur App", href: APP },
        { icon: "github", label: "GitHub", href: REPO },
      ],
    },
  }),
);
