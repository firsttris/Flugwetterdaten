import type { Nav } from "@speicherstadt/docs";

/**
 * The sidebar: file without .md, then its German and English name, also the title of a page without its own `title:`.
 * A new page in docs/ is added here.
 */
export const nav: Nav = [
  ["index", "Übersicht", "Overview"],
  {
    label: ["Für Nutzer", "For users"],
    items: [
      ["nutzung", "Die App", "The app"],
      ["installieren", "Auf dem Handy installieren", "Install on your phone"],
      ["wind-alarm", "Wind-Alarm", "Wind alert"],
      ["datenquellen", "Datenquellen und Berechnungen", "Data sources and calculations"],
      ["faq", "Häufige Fragen", "FAQ"],
    ],
  },
  {
    label: ["Hintergrund", "Background"],
    items: [
      ["architektur", "Aufbau", "Architecture"],
      ["betrieb", "Betrieb und Deployment", "Operations and deployment"],
      ["entwicklung", "Entwicklung", "Development"],
    ],
  },
];
