---
name: docs-review
description: "Unabhängiges Review von geändertem Markdown (docs, README, Skills, AGENTS.md, CLAUDE.md): Stimmt es, ist es kurz, einladend und an einer Stelle? Für jeden Pull Request, der Markdown ändert, vor dem Merge."
---

# Docs-Review

So viel wie nötig, so wenig wie möglich. Ein Befund braucht ein Zitat und einen Beleg dagegen: Datei und Zeile im Code,
die Quelle oder die andere Stelle im Repository. Wortwahl ist Geschmack und kein Befund.

Die Startseite (`docs/index.md` und ihre Übersetzung) wirbt für das Projekt: Die Schritte 2 und 3 gelten für sie nicht.

## 0. Wer prüft?

Nicht die Sitzung, die den Text geschrieben hat. Warst du das, starte einen neuen Agenten mit diesem Skill und der Nummer
des Pull Requests, ohne deine eigene Meinung.

## 1. Stimmt es?

- Zu jeder Aussage über das Projekt die Stelle im Code suchen: Beschriftung, Funktion, Pfad, Einstellung, Vorgabe.
- Befehle ausführen, die nichts ändern. Genannte Pfade, Skripte und Skills müssen existieren.

## 2. Ist es kurz?

Jeden neuen oder geänderten Satz probeweise streichen. Fehlt danach keine Information, ist er ein Befund:

- Ankündigungen („Diese Seite beschreibt …“) und Zusammenfassungen, die den Absatz wiederholen;
- dieselbe Aussage zweimal auf einer Seite;
- Füllwörter und Zahlen, die mit jeder Änderung veralten (Zeilenzahlen, Anzahl der Tests);
- Interna auf einer Seite für Nutzer, die nichts daran ändern, was die Leserin oder der Leser tut oder entscheidet;
- ein langer Absatz mit mehreren Fällen oder Schritten: als Liste schreiben.

Nie gestrichen werden Befehle, Einstellungen, Vorgaben, Grenzen, Voraussetzungen, Links, das Front Matter und Warnungen zu
Sicherheit (auch Flugsicherheit), Recht und Datenverlust.

## 3. Lädt es ein?

Wer mit einer Frage kommt, findet die Antwort beim Überfliegen. Eine Textwand ist ein Befund:

- Die Seite beginnt in ein, zwei Sätzen damit, was man tun kann oder bekommt, dann folgt der häufigste Fall. Sonderfälle,
  Hintergrund und Interna kommen zuletzt, hinter einem Link oder in `<details>`.
- Ein Gedanke je Absatz, etwa drei Zeilen auf einem breiten Bildschirm. Mehreres derselben Art ist eine Liste, Optionen mit
  denselben Feldern eine Tabelle, Schritte eine nummerierte Liste mit dem Befehl darunter.
- Überschriften nennen, was man sucht; jede Bildschirmseite Text hat eine.
- Die Leserin oder den Leser ansprechen, die Wörter der App benutzen, auf Seiten für Nutzer Fachwörter erklären oder weglassen.
- Ein Bild, Diagramm oder Beispiel, wo es einen Absatz spart; eine Warnung in einen Kasten, nicht mitten in einen Satz. Nicht
  alles ist ein Kasten.

## 4. Steht es an einer Stelle?

- Die Schlüsselbegriffe mit `git grep -n -i "<Begriff>" -- '*.md'` suchen. Eine doppelt ausgeschriebene Regel ist ein
  Befund: Sie bleibt an der richtigen Stelle, die andere verlinkt dorthin.
- Was gilt und warum: `docs/`. Was ein Agent tut: ein Skill. Wie ein Skript entscheidet: ein Kommentar im Skript.
  `AGENTS.md` und `CLAUDE.md`: nur wo man nachsieht und was nie passieren darf. README: die Kurzfassung mit Link.
- Ändert sich eine Regel, ändert sich jede Stelle, die sie nennt.

## 5. Die Website

- Eine neue Seite hat eine `description:` im Front Matter und einen Eintrag in `website/src/nav.ts`.
- Startseite und Übersicht gibt es auf Deutsch und Englisch; eine Änderung kommt in beide, im selben Pull Request.
- Build und Prüfung laufen durch: `bun run build` und `bun run check:dist` in `website/`.

## 6. Bericht

Ein Kommentar am Pull Request, auch ohne Befunde: je Befund das Zitat, der Beleg und was stattdessen gilt.
