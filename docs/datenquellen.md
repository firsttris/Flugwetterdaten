---
description: Woher Wind, Vorhersage, TAF, Pegel, Wassertemperatur und Strömung kommen, und was davon geschätzt ist.
---

# Datenquellen und Berechnungen

Hier siehst du, woher jeder Wert kommt und was nur geschätzt ist.

| Wert | Quelle |
|---|---|
| Wind jetzt, Windverlauf, Flugwetter | METAR EDSB (Baden-Airpark) von [aviationweather.gov](https://aviationweather.gov/data/api/) |
| TAF | [aviationweather.gov](https://aviationweather.gov/data/api/) |
| Vorhersage 5 Tage, Sonnenauf- und -untergang | [Open-Meteo](https://open-meteo.com/), Modell ICON des DWD |
| Pegel, Abfluss, Hochwasser | [Pegelonline](https://www.pegelonline.wsv.de/) (WSV), Pegel Iffezheim |
| Wassertemperatur | [LUBW](https://niz.baden-wuerttemberg.de), Messstelle 2838 |

Schlägt ein Abruf fehl, bleiben die letzten Werte stehen.

## METAR

Die Wettermeldung des Flughafens, in der Regel alle 30 Minuten: Wind (Richtung in Grad, Mittelwind und
Böen in Knoten), Sicht, Wolken, Temperatur, Taupunkt und QNH. Die Richtung ist die, **aus der** der
Wind kommt. „VRB“ heißt wechselnde Richtung, meist bei schwachem Wind.

> [!IMPORTANT]
> Der Flughafen liegt einige Kilometer vom Spot entfernt. Am Rhein kann der Wind anders sein als
> gemessen.

## Vorhersage

Eine Modellrechnung, keine Messung, für den Punkt 48,78° N / 8,05° O am Rhein. Zum Vergleich gibt es
in der App die Links unter „Zweite Meinung“.

- Modell **ICON** des Deutschen Wetterdienstes über Open-Meteo (`icon_seamless`)
- Tag 1 und 2: ICON-D2 mit 2 km Raster
- Tag 3 bis 5: ICON-EU mit 7 km Raster

Die Balken tragen die Windfinder-Farben, eine je 2 Knoten: von Lila (Flaute) über Blau, Grün (um
20 kn), Gelb und Orange bis Rot (ab 40 kn).

## TAF

Die offizielle Flughafen-Vorhersage für 24 bis 30 Stunden. Sie nennt nur Änderungen und ist gröber als
die Modellvorhersage. Die App übersetzt die Abschnitte:

| Kürzel | In der App |
|---|---|
| `BECMG` | Übergang |
| `TEMPO` | zeitweise |
| `FM` | ab |
| `PROB30` / `PROB40` | 30 % / 40 % möglich |

## Pegel und Trend

Aktueller Wasserstand am Pegel Iffezheim, verglichen mit dem Wert von vor 24 Stunden: mehr als 2 cm
höher ist **steigend**, mehr als 2 cm tiefer **fallend**, sonst **stabil**.

## Hochwasser

Die App zeigt **Hochwasser**, **Niedrigwasser** oder **Normal** nach der Einordnung von Pegelonline
(Mittelniedrig- und Mittelhochwasser, Hoch- und Niedrigwassermarken). Fehlt die Einordnung, steht
„Unbekannt“ da.

## Alte Messwerte

> [!IMPORTANT]
> Eine Messung von Pegelonline gilt als veraltet, wenn sie 3 Stunden alt oder älter ist oder ihre Zeit
> fehlt:
>
> - **Hochwasser**: zeigt **Veraltet**; ein altes **Hochwasser** bleibt stehen.
> - **Pegel**: statt des Trends steht **veraltet** da.
> - **Strömung**: „–“, wenn der Abfluss veraltet ist.

## Strömung

Nicht gemessen, sondern aus dem Abfluss geschätzt:

```
mittlere Geschwindigkeit = Abfluss / Querschnitt        Querschnitt ≈ 300 m × 6 m
Oberfläche              ≈ 1,3 × mittlere Geschwindigkeit
```

Bei 1.120 m³/s sind das etwa 2,9 km/h. Breite und Tiefe sind grobe Annahmen: Der Wert taugt zum
Vergleich von Tag zu Tag, nicht als genaue Zahl.
