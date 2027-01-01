---
description: "Was die App zeigt: Wind jetzt mit Kompass, Vorhersage für 5 Tage, Rhein-Pegel, Flugwetter EDSB und die Einstellungen."
---

# Die App

Oben steht der Wind, darunter Vorhersage, Rhein und Flugwetter. Alle Werte laden sich alle paar
Minuten von selbst neu und sofort, wenn du die App wieder öffnest.

<img src="screenshot-phone.png" alt="Die App auf dem Handy im hellen Design: 17 Knoten, Böen 24, Wind aus 050 Grad, Kompass mit grünem Bereich" width="360">

## Kopfzeile

- **Stand 15:50 · vor 8 Min**: wann der letzte METAR gemessen wurde.
- **Veraltet** und grauer Punkt: die Messung ist älter als 90 Minuten oder hat keine Zeit.
- Zahnrad rechts oben: die [Einstellungen](#einstellungen).

## Wind jetzt

Groß steht der **Mittelwind** aus dem letzten METAR des Baden-Airparks (EDSB), darunter **Böen** und
die **Richtung**, aus der der Wind kommt.

- **Punkt** neben „Wind jetzt“: grau, wenn der METAR veraltet ist oder fehlt.
- **Balken**: vom Mittelwind (Kreis) bis zu den Böen, Skala bis 35 kn.
- **Kompass**: Die Nadel zeigt, **wohin** der Wind weht, der Kreis am anderen Ende, woher er kommt.
- **Grüner Bereich** (20–80°, Nord-Ost): die Lieblingsrichtung am Spot. Liegt der Wind darin, werden
  Nadel und Gradzahl grün, außer der METAR ist **veraltet**.
- **Fächer** um die Nadel: so stark hat die Richtung in der letzten Stunde geschwankt.
- **VRB** statt Nadel: wechselnde Richtungen oder Windstille.
- **Windlinien** im Hintergrund: ziehen in Windrichtung, schneller bei mehr Wind.

## Windverlauf letzte 6 Stunden

Mittelwind als Fläche, Böen gestrichelt. Die Pfeile darüber zeigen, wohin der Wind weht, grün bei
Nord-Ost.

## Vorhersage 5 Tage

<img src="screenshot-forecast.png" alt="Vorhersage für fünf Tage, Stunde für Stunde von 6 bis 21 Uhr, Balken in den Windfinder-Farben">

Eine Zeile pro Tag, eine Spalte pro Stunde von 6 bis 21 Uhr. Vergangene Stunden sind blasser.

| Zeichen | Bedeutung |
|---|---|
| **Pfeil** | wohin der Wind weht, grün bei Nord-Ost |
| **Zahl** | Mittelwind, fett und grün bei Nord-Ost |
| **Balken** | Mittelwind in den Windfinder-Farben, Legende unter der Vorhersage |
| **Strich** | Böen |

Es ist eine [Modellrechnung](datenquellen.md#vorhersage), keine Messung.

## Rhein

| Kachel | Bedeutung |
|---|---|
| **Wassertemperatur** | letzte Messung der LUBW mit Uhrzeit |
| **Pegel Iffezheim** | Wasserstand; „steigend“ oder „fallend“ ab mehr als 2 cm Unterschied zu gestern, sonst „stabil“; [bei alter Messung](datenquellen.md#alte-messwerte) „veraltet“ |
| **Strömung** | an der Oberfläche, [grob geschätzt](datenquellen.md#strömung), deshalb „ca.“; „–“ bei [altem Abfluss](datenquellen.md#alte-messwerte) |
| **Hochwasser** | Normal, Niedrigwasser oder Hochwasser laut Pegelonline; „Unbekannt“, wenn Pegelonline nichts einordnet; [„Veraltet“](datenquellen.md#alte-messwerte) bei alter Messung |

## Flugwetter EDSB

<img src="screenshot-flight.png" alt="Flugwetter: Temperatur, Taupunkt, QNH, Sicht, Wolken, Sonnenauf- und -untergang, Roh-METAR und aufgeklappte TAF">

- Temperatur, Taupunkt, Luftdruck (QNH), Sicht, Wolken, Sonnenauf- und -untergang
- Flugwetterkategorie (VFR, MVFR, IFR, LIFR) und METAR im Original. Ist der METAR älter als 90 Minuten,
  steht statt „VFR“ **Veraltet** da; andere Kategorien bekommen den Zusatz „veraltet“.
- **Vorhersage (TAF)**: die offizielle Flughafen-Vorhersage für 24 bis 30 Stunden, in normaler Sprache
  und im Original

Du kannst die Karte in den Einstellungen ausblenden.

## Zweite Meinung

Links zu Windfinder Superforecast und Meteociel, also anderen Vorhersagemodellen zum Vergleichen.

## Einstellungen

<img src="screenshot-settings.png" alt="Einstellungen: Wind-Alarm, Windeinheit, Design, Flugwetter anzeigen, App installieren und zurücksetzen" width="360">

Die Einstellungen bleiben auf diesem Gerät. Ist der Wind-Alarm an, gehen seine Einstellungen und die
Windeinheit auch [an den Server](wind-alarm.md#datenschutz).

| Einstellung | Wirkung |
|---|---|
| **Wind-Alarm** | Push-Nachricht bei passendem Wind, siehe [Wind-Alarm](wind-alarm.md) |
| **Windeinheit** | Knoten, km/h oder Beaufort |
| **Design** | System, Hell oder Dunkel |
| **Flugwetter anzeigen** | blendet die Karte Flugwetter ein oder aus |
| **Auf den Startbildschirm** | installiert die App, wenn der Browser das anbietet ([Anleitung](installieren.md)) |
| **App zurücksetzen** | leert den Cache und lädt neu, hilft, wenn etwas hängt |

> [!TIP]
> Mit „Bewegung reduzieren“ auf deinem Gerät zeigt die App alles ohne Animationen.
